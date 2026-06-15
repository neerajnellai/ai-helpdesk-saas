import { createFileRoute, Outlet, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Inbox, Ticket, Users, BarChart3, Settings, LogOut, ChevronLeft, Menu, BookOpen,
} from "lucide-react";
import { getStoredAuth, clearAuth, type AuthUser } from "../lib/auth";
import { ticketApi } from "../lib/api/tickets";
import { getToken } from "../lib/api/client";
import { getAgentStatus, setAgentStatus, STATUS_CONFIG, type AgentStatus } from "../lib/agent-status";

export const Route = createFileRoute("/app")({
  component: AppLayout,
});

function AppLayout() {
  const navigate = useNavigate();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [status, setStatus] = useState<AgentStatus>("ONLINE");
  const [statusOpen, setStatusOpen] = useState(false);

  useEffect(() => {
    const stored = getStoredAuth();
    if (!stored) {
      navigate({ to: "/login" });
    } else {
      setUser(stored);
      setStatus(getAgentStatus(stored.id));
    }
  }, [navigate]);

  const hasToken = !!getToken();

  const { data: counts } = useQuery({
    queryKey: ["ticket-counts"],
    queryFn: ticketApi.counts,
    enabled: hasToken,
    refetchInterval: 30_000,
    staleTime: 20_000,
  });

  function handleSignOut() {
    clearAuth();
    navigate({ to: "/login" });
  }

  if (!user) return null;

  const openCount = counts?.OPEN ?? null;

  const NAV_ITEMS = [
    { label: "Inbox", icon: Inbox, to: "/app/inbox", count: openCount },
    { label: "Tickets", icon: Ticket, to: "/app/tickets", count: null },
    { label: "Customers", icon: Users, to: "/app/customers", count: null },
    { label: "Reports", icon: BarChart3, to: "/app/reports", count: null },
    { label: "Knowledge Base", icon: BookOpen, to: "/app/knowledge-base", count: null },
  ] as const;

  return (
    <div className="flex h-screen overflow-hidden bg-zinc-50">
      <aside
        className={`flex flex-shrink-0 flex-col border-r border-border bg-white transition-all duration-200 ${
          collapsed ? "w-14" : "w-56"
        }`}
      >
        {/* Header */}
        <div className="flex h-14 items-center justify-between border-b border-border px-3">
          {!collapsed && (
            <span className="truncate font-mono text-xs font-bold uppercase italic tracking-tighter text-foreground">
              LuminaDesk
            </span>
          )}
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="ml-auto flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-zinc-100 hover:text-foreground"
          >
            {collapsed ? <Menu className="size-4" /> : <ChevronLeft className="size-4" />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto p-2">
          {!collapsed && (
            <p className="mb-1 px-2 py-1.5 font-mono text-[9px] font-bold uppercase tracking-widest text-muted-foreground">
              Workspace
            </p>
          )}
          <ul className="space-y-0.5">
            {NAV_ITEMS.map(({ label, icon: Icon, to, count }) => (
              <li key={to}>
                <Link
                  to={to}
                  activeOptions={{ exact: false }}
                  className="group flex items-center gap-2.5 rounded-md px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-zinc-100 hover:text-foreground [&.active]:bg-primary/8 [&.active]:font-semibold [&.active]:text-primary"
                >
                  <Icon className="size-4 shrink-0" />
                  {!collapsed && (
                    <>
                      <span className="flex-1 truncate">{label}</span>
                      {count != null && count > 0 && (
                        <span className="font-mono text-[10px] tabular-nums">
                          {count}
                        </span>
                      )}
                    </>
                  )}
                </Link>
              </li>
            ))}
          </ul>

          <div className="my-3 border-t border-border" />

          <ul className="space-y-0.5">
            <li>
              <Link
                to="/app/settings"
                activeOptions={{ exact: false }}
                className="flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-zinc-100 hover:text-foreground [&.active]:bg-primary/8 [&.active]:font-semibold [&.active]:text-primary"
              >
                <Settings className="size-4 shrink-0" />
                {!collapsed && <span>Settings</span>}
              </Link>
            </li>
          </ul>
        </nav>

        {/* User profile */}
        <div className="border-t border-border p-2">
          <div className="relative">
            {statusOpen && (
              <div className="absolute bottom-full left-0 mb-1 w-full rounded-lg border border-border bg-white shadow-lg z-20 py-1">
                {(["ONLINE", "BUSY", "AWAY"] as AgentStatus[]).map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setAgentStatus(user.id, s);
                      setStatus(s);
                      setStatusOpen(false);
                    }}
                    className={`flex w-full items-center gap-2 px-3 py-1.5 text-xs hover:bg-zinc-50 ${status === s ? "font-semibold" : ""}`}
                  >
                    <span className={`size-2 rounded-full ${STATUS_CONFIG[s].dot}`} />
                    {STATUS_CONFIG[s].label}
                  </button>
                ))}
              </div>
            )}
            <div
              className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 hover:bg-zinc-50"
              onClick={() => setStatusOpen((o) => !o)}
            >
              <div className="relative shrink-0">
                <div className="grid size-7 place-items-center rounded-full bg-primary/10 font-mono text-[10px] font-bold text-primary">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className={`absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-white ${STATUS_CONFIG[status].dot}`} />
              </div>
              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-foreground">{user.name}</p>
                  <p className="truncate font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                    {STATUS_CONFIG[status].label}
                  </p>
                </div>
              )}
              <button
                onClick={(e) => { e.stopPropagation(); handleSignOut(); }}
                title="Sign out"
                className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-zinc-100 hover:text-destructive"
              >
                <LogOut className="size-3.5" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
