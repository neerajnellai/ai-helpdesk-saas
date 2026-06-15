const KEY = "ptd_time_logs";

export interface TimeLog {
  id: string;
  ticketId: number;
  minutes: number;
  note: string;
  agentName: string;
  loggedAt: string;
}

function getAll(): TimeLog[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); }
  catch { return []; }
}

export function getTimeLogs(ticketId: number): TimeLog[] {
  return getAll().filter((l) => l.ticketId === ticketId);
}

export function addTimeLog(entry: Omit<TimeLog, "id" | "loggedAt">): TimeLog {
  const log: TimeLog = { ...entry, id: Date.now().toString(), loggedAt: new Date().toISOString() };
  const all = getAll();
  all.push(log);
  localStorage.setItem(KEY, JSON.stringify(all));
  return log;
}

export function deleteTimeLog(id: string): void {
  localStorage.setItem(KEY, JSON.stringify(getAll().filter((l) => l.id !== id)));
}

export function formatMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}
