import { clearToken, setToken } from "./api/client";
import type { AuthResponse } from "./api/types";

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: "ADMIN" | "AGENT";
};

const AUTH_KEY = "ptd_session";

export function getStoredAuth(): AuthUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(AUTH_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

function setStoredAuth(user: AuthUser): void {
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
}

export function clearAuth(): void {
  localStorage.removeItem(AUTH_KEY);
  clearToken();
}

export async function signIn(
  email: string,
  password: string,
): Promise<AuthUser> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(
      (body as { message?: string }).message ?? "Invalid email or password.",
    );
  }

  const data: AuthResponse = await res.json();
  setToken(data.token);

  const user: AuthUser = {
    id: String(data.user.id),
    email: data.user.email,
    name: data.user.name,
    role: data.user.role as "ADMIN" | "AGENT",
  };
  setStoredAuth(user);
  return user;
}
