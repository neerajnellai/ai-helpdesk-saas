import { api } from "./client";
import type { TagResponse, TeamResponse, UserResponse } from "./types";

export const userApi = {
  list: () => api.get<UserResponse[]>("/users"),
  get: (id: number) => api.get<UserResponse>(`/users/${id}`),
  create: (data: {
    email: string;
    name: string;
    password: string;
    role: "ADMIN" | "AGENT";
    teamId?: number;
  }) => api.post<UserResponse>("/users", data),
  update: (
    id: number,
    data: { name?: string; role?: string; teamId?: number; active?: boolean },
  ) => api.put<UserResponse>(`/users/${id}`, data),
  delete: (id: number) => api.delete<void>(`/users/${id}`),
  me: () => api.get<UserResponse>("/auth/me"),
};

export const teamApi = {
  list: () => api.get<TeamResponse[]>("/teams"),
  get: (id: number) => api.get<TeamResponse>(`/teams/${id}`),
  create: (data: { name: string; description?: string }) =>
    api.post<TeamResponse>("/teams", data),
  update: (id: number, data: { name?: string; description?: string }) =>
    api.put<TeamResponse>(`/teams/${id}`, data),
  delete: (id: number) => api.delete<void>(`/teams/${id}`),
};

export const tagApi = {
  list: () => api.get<TagResponse[]>("/tags"),
  create: (data: { name: string; color: string }) =>
    api.post<TagResponse>("/tags", data),
  delete: (id: number) => api.delete<void>(`/tags/${id}`),
};
