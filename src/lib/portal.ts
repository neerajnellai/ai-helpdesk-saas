const KEY = "ptd_portal_submissions";

export interface PortalTicket {
  id: string;
  name: string;
  email: string;
  subject: string;
  description: string;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED";
  submittedAt: string;
}

export function getPortalTickets(): PortalTicket[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); }
  catch { return []; }
}

export function submitPortalTicket(
  data: Pick<PortalTicket, "name" | "email" | "subject" | "description">
): PortalTicket {
  const ticket: PortalTicket = {
    ...data,
    id: Math.random().toString(36).slice(2, 10).toUpperCase(),
    status: "OPEN",
    submittedAt: new Date().toISOString(),
  };
  const all = getPortalTickets();
  all.push(ticket);
  localStorage.setItem(KEY, JSON.stringify(all));
  return ticket;
}

export function trackPortalTicket(id: string, email: string): PortalTicket | undefined {
  return getPortalTickets().find(
    (t) => t.id.toUpperCase() === id.toUpperCase() && t.email.toLowerCase() === email.toLowerCase()
  );
}
