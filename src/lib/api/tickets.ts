import { api } from "./client";
import type {
  MessageResponse,
  PageResponse,
  TicketPriority,
  TicketResponse,
  TicketStatus,
} from "./types";

export interface TicketFilters {
  status?: TicketStatus;
  priority?: TicketPriority;
  assigneeId?: number;
  customerId?: number;
  teamId?: number;
  q?: string;
  page?: number;
  size?: number;
}

function buildQuery(filters: TicketFilters): string {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", filters.status);
  if (filters.priority) params.set("priority", filters.priority);
  if (filters.assigneeId) params.set("assigneeId", String(filters.assigneeId));
  if (filters.customerId) params.set("customerId", String(filters.customerId));
  if (filters.teamId) params.set("teamId", String(filters.teamId));
  if (filters.q) params.set("q", filters.q);
  if (filters.page != null) params.set("page", String(filters.page));
  if (filters.size != null) params.set("size", String(filters.size));
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export const ticketApi = {
  list: (filters: TicketFilters = {}) =>
    api.get<PageResponse<TicketResponse>>(
      `/tickets${buildQuery({ size: 50, ...filters })}`,
    ),

  get: (id: number) => api.get<TicketResponse>(`/tickets/${id}`),

  create: (data: {
    subject: string;
    description?: string;
    customerId: number;
    priority?: TicketPriority;
    channel?: string;
    assigneeId?: number;
    teamId?: number;
    tagIds?: number[];
  }) => api.post<TicketResponse>("/tickets", data),

  update: (
    id: number,
    data: {
      status?: TicketStatus;
      priority?: TicketPriority;
      assigneeId?: number;
      teamId?: number;
      tagIds?: number[];
      subject?: string;
    },
  ) => api.put<TicketResponse>(`/tickets/${id}`, data),

  delete: (id: number) => api.delete<void>(`/tickets/${id}`),

  counts: () =>
    api.get<Record<TicketStatus, number>>("/tickets/counts"),

  addMessage: (
    ticketId: number,
    data: { body: string; messageType: "REPLY" | "NOTE" },
  ) =>
    api.post<MessageResponse>(`/tickets/${ticketId}/messages`, data),

  getMessages: (ticketId: number) =>
    api.get<MessageResponse[]>(`/tickets/${ticketId}/messages`),
};
