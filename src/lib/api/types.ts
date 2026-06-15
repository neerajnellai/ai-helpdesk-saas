export type TicketStatus = "OPEN" | "PENDING" | "ON_HOLD" | "RESOLVED" | "CLOSED";
export type TicketPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type TicketChannel = "EMAIL" | "CHAT" | "PHONE" | "SOCIAL" | "WEB" | "API";
export type UserRole = "ADMIN" | "AGENT";
export type MessageType = "REPLY" | "NOTE" | "ACTIVITY";
export type SenderType = "AGENT" | "CUSTOMER" | "SYSTEM";

export interface TagResponse {
  id: number;
  name: string;
  color: string;
}

export interface TeamResponse {
  id: number;
  name: string;
  description?: string;
  memberCount: number;
  createdAt: string;
}

export interface UserResponse {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  teamId?: number;
  teamName?: string;
  avatarUrl?: string;
  active: boolean;
  createdAt: string;
}

export interface CustomerResponse {
  id: number;
  email: string;
  name: string;
  phone?: string;
  company?: string;
  avatarUrl?: string;
  createdAt: string;
  openTickets: number;
}

export interface MessageResponse {
  id: number;
  ticketId: number;
  body: string;
  messageType: MessageType;
  senderType: SenderType;
  senderId?: number;
  senderName?: string;
  createdAt: string;
}

export interface TicketResponse {
  id: number;
  subject: string;
  description?: string;
  status: TicketStatus;
  priority: TicketPriority;
  channel: TicketChannel;
  customer: CustomerResponse;
  assignee?: UserResponse;
  team?: TeamResponse;
  tags: TagResponse[];
  messages?: MessageResponse[];
  messageCount: number;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  dueAt?: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface AuthResponse {
  token: string;
  user: UserResponse;
}
