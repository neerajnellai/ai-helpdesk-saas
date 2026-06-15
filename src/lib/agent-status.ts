const KEY_PREFIX = "ptd_agent_status_";

export type AgentStatus = "ONLINE" | "BUSY" | "AWAY";

export const STATUS_CONFIG: Record<AgentStatus, { label: string; dot: string }> = {
  ONLINE: { label: "Online", dot: "bg-emerald-500" },
  BUSY: { label: "Busy", dot: "bg-amber-500" },
  AWAY: { label: "Away", dot: "bg-zinc-400" },
};

export function getAgentStatus(userId: string): AgentStatus {
  if (typeof window === "undefined") return "ONLINE";
  return (localStorage.getItem(`${KEY_PREFIX}${userId}`) as AgentStatus) ?? "ONLINE";
}

export function setAgentStatus(userId: string, status: AgentStatus): void {
  localStorage.setItem(`${KEY_PREFIX}${userId}`, status);
}
