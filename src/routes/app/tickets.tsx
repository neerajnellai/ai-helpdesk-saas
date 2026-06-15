import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  Mail, MessageSquare, Phone, Globe, Monitor, Code2,
  Clock, Tag as TagIcon, User, ChevronDown, Send, Lock,
  RefreshCw, AlertCircle, Plus, X,
} from "lucide-react";
import { ticketApi } from "../../lib/api/tickets";
import { userApi } from "../../lib/api/users";
import { customerApi } from "../../lib/api/customers";
import { getStoredAuth } from "../../lib/auth";
import type {
  MessageType, TicketPriority, TicketResponse, TicketStatus,
} from "../../lib/api/types";

export const Route = createFileRoute("/app/tickets")({
  component: TicketsPage,
});

// ─── shared helpers ──────────────────────────────────────────────────────────

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d`;
  return `${Math.floor(d / 30)}mo`;
}

const STATUS_STYLES: Record<TicketStatus, string> = {
  OPEN: "bg-green-50 text-green-700 border-green-200",
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  ON_HOLD: "bg-zinc-100 text-zinc-600 border-zinc-200",
  RESOLVED: "bg-blue-50 text-blue-700 border-blue-200",
  CLOSED: "bg-zinc-200 text-zinc-500 border-zinc-300",
};

const PRIORITY_DOT: Record<string, string> = {
  LOW: "bg-zinc-400",
  MEDIUM: "bg-blue-500",
  HIGH: "bg-amber-500",
  URGENT: "bg-red-500",
};

const PRIORITY_LABEL: Record<string, string> = {
  LOW: "Low", MEDIUM: "Medium", HIGH: "High", URGENT: "Urgent",
};

const STATUS_OPTIONS: TicketStatus[] = ["OPEN", "PENDING", "ON_HOLD", "RESOLVED", "CLOSED"];
const PRIORITY_OPTIONS: TicketPriority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];

function ChannelIcon({ channel }: { channel: string }) {
  const cls = "size-3 text-muted-foreground";
  switch (channel) {
    case "EMAIL": return <Mail className={cls} />;
    case "CHAT": return <MessageSquare className={cls} />;
    case "PHONE": return <Phone className={cls} />;
    case "SOCIAL": return <Globe className={cls} />;
    case "WEB": return <Monitor className={cls} />;
    case "API": return <Code2 className={cls} />;
    default: return null;
  }
}

function Avatar({ name }: { name: string }) {
  return (
    <div className="size-6 grid shrink-0 place-items-center rounded-full bg-primary/10 font-mono text-[10px] font-bold text-primary">
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

// ─── New ticket dialog ───────────────────────────────────────────────────────

function NewTicketDialog({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const { data: customers } = useQuery({
    queryKey: ["customers"],
    queryFn: () => customerApi.list(),
  });
  const { data: users } = useQuery({ queryKey: ["users"], queryFn: userApi.list });

  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [priority, setPriority] = useState<TicketPriority>("MEDIUM");
  const [assigneeId, setAssigneeId] = useState("");
  const [error, setError] = useState("");

  const create = useMutation({
    mutationFn: () =>
      ticketApi.create({
        subject,
        description: description || undefined,
        customerId: Number(customerId),
        priority,
        channel: "WEB",
        assigneeId: assigneeId ? Number(assigneeId) : undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tickets"] });
      onClose();
    },
    onError: (e: Error) => setError(e.message),
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-mono text-xs font-bold uppercase tracking-widest">
            New Ticket
          </h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="size-4" />
          </button>
        </div>
        <div className="space-y-3 p-5">
          <div>
            <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Subject *
            </label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="Describe the issue briefly"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Customer *
            </label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Select customer…</option>
              {customers?.content.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.company ? `(${c.company})` : ""}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TicketPriority)}
                className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {PRIORITY_OPTIONS.map((p) => (
                  <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Assign to
              </label>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="">Unassigned</option>
                {users?.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full resize-none rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="Optional details…"
            />
          </div>
          {error && (
            <p className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}
        </div>
        <div className="flex justify-end gap-2 border-t border-border px-5 py-4">
          <button
            onClick={onClose}
            className="rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground hover:bg-zinc-50"
          >
            Cancel
          </button>
          <button
            onClick={() => create.mutate()}
            disabled={!subject.trim() || !customerId || create.isPending}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-40"
          >
            {create.isPending ? "Creating…" : "Create Ticket"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Ticket row ───────────────────────────────────────────────────────────────

function TicketRow({
  ticket, selected, onClick,
}: {
  ticket: TicketResponse; selected: boolean; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full border-b border-border px-3 py-3 text-left transition-colors hover:bg-zinc-50 ${
        selected ? "bg-primary/5 border-l-2 border-l-primary" : ""
      }`}
    >
      <div className="flex items-start gap-2">
        <div className={`mt-1.5 size-2 shrink-0 rounded-full ${PRIORITY_DOT[ticket.priority]}`} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span
              className={`inline-flex items-center rounded border px-1 py-0.5 font-mono text-[9px] font-bold uppercase ${STATUS_STYLES[ticket.status]}`}
            >
              {ticket.status.replace("_", " ")}
            </span>
            <ChannelIcon channel={ticket.channel} />
          </div>
          <p className="truncate text-sm font-semibold text-foreground leading-tight">
            {ticket.subject}
          </p>
          <p className="truncate text-xs text-muted-foreground mt-0.5">
            {ticket.customer.name}
            {ticket.customer.company ? ` · ${ticket.customer.company}` : ""}
          </p>
          <div className="mt-1.5 flex items-center gap-2 text-[10px] text-muted-foreground font-mono">
            <Clock className="size-2.5" />
            <span>{timeAgo(ticket.updatedAt)}</span>
            {ticket.messageCount > 0 && (
              <>
                <MessageSquare className="size-2.5 ml-1" />
                <span>{ticket.messageCount}</span>
              </>
            )}
            {ticket.assignee && (
              <>
                <User className="size-2.5 ml-1" />
                <span className="truncate max-w-[60px]">{ticket.assignee.name}</span>
              </>
            )}
          </div>
          {ticket.tags.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {ticket.tags.slice(0, 2).map((t) => (
                <span
                  key={t.id}
                  className="flex items-center gap-0.5 rounded px-1 py-0.5 font-mono text-[9px] font-medium"
                  style={{ backgroundColor: `${t.color}20`, color: t.color }}
                >
                  <TagIcon className="size-2" />
                  {t.name}
                </span>
              ))}
              {ticket.tags.length > 2 && (
                <span className="font-mono text-[9px] text-muted-foreground">
                  +{ticket.tags.length - 2}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </button>
  );
}

// ─── Thread (reused from inbox) ──────────────────────────────────────────────

function Thread({ ticket }: { ticket: TicketResponse }) {
  const qc = useQueryClient();
  const auth = getStoredAuth();
  const [tab, setTab] = useState<MessageType>("REPLY");
  const [body, setBody] = useState("");
  const [statusOpen, setStatusOpen] = useState(false);

  const { data: users } = useQuery({
    queryKey: ["users"],
    queryFn: userApi.list,
    staleTime: 60_000,
  });

  const sendMessage = useMutation({
    mutationFn: ({ b, t }: { b: string; t: MessageType }) =>
      ticketApi.addMessage(ticket.id, { body: b, messageType: t }),
    onSuccess: () => {
      setBody("");
      qc.invalidateQueries({ queryKey: ["ticket", ticket.id] });
      qc.invalidateQueries({ queryKey: ["tickets"] });
    },
  });

  const updateStatus = useMutation({
    mutationFn: (status: TicketStatus) => ticketApi.update(ticket.id, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ticket", ticket.id] });
      qc.invalidateQueries({ queryKey: ["tickets"] });
      setStatusOpen(false);
    },
  });

  const updateAssignee = useMutation({
    mutationFn: (assigneeId: number) => ticketApi.update(ticket.id, { assigneeId }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ticket", ticket.id] }),
  });

  const messages = ticket.messages ?? [];

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-start gap-3 border-b border-border bg-white px-5 py-3">
        <div className="flex-1 min-w-0">
          <h2 className="truncate text-sm font-bold text-foreground">
            #{ticket.id} · {ticket.subject}
          </h2>
          <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-[10px] text-muted-foreground">
            <span>{ticket.customer.name}</span>
            {ticket.customer.company && <span>· {ticket.customer.company}</span>}
            <span>· {ticket.customer.email}</span>
            <span>· opened {timeAgo(ticket.createdAt)}</span>
          </div>
        </div>

        <div className="relative">
          <button
            onClick={() => setStatusOpen((o) => !o)}
            className={`flex items-center gap-1 rounded border px-2 py-1 font-mono text-[10px] font-bold uppercase transition-opacity hover:opacity-80 ${STATUS_STYLES[ticket.status]}`}
          >
            {ticket.status.replace("_", " ")}
            <ChevronDown className="size-3" />
          </button>
          {statusOpen && (
            <div className="absolute right-0 top-full z-20 mt-1 w-36 rounded-lg border border-border bg-white shadow-lg">
              {STATUS_OPTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => updateStatus.mutate(s)}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs hover:bg-zinc-50"
                >
                  <span className={`inline-flex rounded border px-1 py-0.5 font-mono text-[9px] font-bold uppercase ${STATUS_STYLES[s]}`}>
                    {s.replace("_", " ")}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <select
          value={ticket.assignee?.id ?? ""}
          onChange={(e) => updateAssignee.mutate(Number(e.target.value))}
          className="rounded border border-border bg-white px-2 py-1 font-mono text-[10px] text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">Unassigned</option>
          {users?.map((u) => (
            <option key={u.id} value={u.id}>{u.name}</option>
          ))}
        </select>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
        {messages.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">No messages yet.</p>
        )}
        {messages.map((msg) => {
          if (msg.messageType === "ACTIVITY") {
            return (
              <div key={msg.id} className="flex items-center gap-2 py-1">
                <div className="h-px flex-1 bg-border" />
                <span className="font-mono text-[10px] text-muted-foreground whitespace-nowrap">
                  {msg.body}
                </span>
                <div className="h-px flex-1 bg-border" />
              </div>
            );
          }
          if (msg.messageType === "NOTE") {
            return (
              <div key={msg.id} className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                <div className="mb-1.5 flex items-center gap-1.5">
                  <Lock className="size-3 text-amber-600" />
                  <span className="font-mono text-[10px] font-bold uppercase text-amber-700">
                    Internal note
                  </span>
                  <span className="ml-auto font-mono text-[10px] text-amber-600">
                    {msg.senderName} · {timeAgo(msg.createdAt)}
                  </span>
                </div>
                <p className="text-sm text-amber-900 whitespace-pre-wrap">{msg.body}</p>
              </div>
            );
          }
          const isAgent = msg.senderType === "AGENT";
          return (
            <div key={msg.id} className={`flex gap-2.5 ${isAgent ? "flex-row-reverse" : ""}`}>
              <Avatar name={msg.senderName ?? "?"} />
              <div
                className={`max-w-[72%] rounded-xl px-3.5 py-2.5 ${
                  isAgent ? "bg-primary text-primary-foreground" : "bg-zinc-100 text-foreground"
                }`}
              >
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.body}</p>
                <p className={`mt-1 font-mono text-[9px] ${isAgent ? "text-primary-foreground/60" : "text-muted-foreground"}`}>
                  {msg.senderName} · {timeAgo(msg.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-border bg-white p-4">
        <div className="mb-2 flex gap-1">
          {(["REPLY", "NOTE"] as MessageType[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex items-center gap-1 rounded-md px-2.5 py-1 font-mono text-[10px] font-bold uppercase transition-colors ${
                tab === t
                  ? t === "NOTE" ? "bg-amber-100 text-amber-700" : "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-zinc-100"
              }`}
            >
              {t === "NOTE" ? <Lock className="size-2.5" /> : <Send className="size-2.5" />}
              {t}
            </button>
          ))}
        </div>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={tab === "REPLY" ? "Write a reply…" : "Add an internal note…"}
          rows={3}
          className={`w-full resize-none rounded-lg border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 ${
            tab === "NOTE"
              ? "border-amber-200 bg-amber-50 placeholder:text-amber-400 focus:ring-amber-200"
              : "border-border bg-zinc-50 placeholder:text-muted-foreground/50 focus:ring-primary/20"
          }`}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && body.trim()) {
              sendMessage.mutate({ b: body.trim(), t: tab });
            }
          }}
        />
        <div className="mt-2 flex items-center justify-between">
          <span className="font-mono text-[10px] text-muted-foreground">
            {auth?.name} · Cmd+Enter to send
          </span>
          <button
            onClick={() => { if (body.trim()) sendMessage.mutate({ b: body.trim(), t: tab }); }}
            disabled={!body.trim() || sendMessage.isPending}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            <Send className="size-3" />
            {sendMessage.isPending ? "Sending…" : tab === "NOTE" ? "Add Note" : "Send Reply"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

function TicketsPage() {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<TicketStatus | "">("");
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | "">("");
  const [showNew, setShowNew] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["tickets", { status: statusFilter, priority: priorityFilter, q: search }],
    queryFn: () =>
      ticketApi.list({
        status: statusFilter || undefined,
        priority: priorityFilter || undefined,
        q: search || undefined,
        size: 100,
      }),
    refetchInterval: 30_000,
  });

  const { data: ticket, isLoading: ticketLoading } = useQuery({
    queryKey: ["ticket", selectedId],
    queryFn: () => ticketApi.get(selectedId!),
    enabled: selectedId != null,
  });

  const tickets = data?.content ?? [];

  return (
    <>
      {showNew && <NewTicketDialog onClose={() => setShowNew(false)} />}
      <div className="flex h-full overflow-hidden">
        {/* Left panel */}
        <div className="flex w-80 shrink-0 flex-col border-r border-border">
          {/* Header */}
          <div className="flex h-14 items-center gap-2 border-b border-border bg-white px-4">
            <h1 className="font-mono text-xs font-bold uppercase tracking-widest text-foreground">
              Tickets
            </h1>
            {!isLoading && (
              <span className="rounded bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary">
                {data?.totalElements ?? 0}
              </span>
            )}
            <button
              onClick={() => refetch()}
              className="flex size-6 items-center justify-center rounded text-muted-foreground hover:bg-zinc-100"
              title="Refresh"
            >
              <RefreshCw className="size-3.5" />
            </button>
            <button
              onClick={() => setShowNew(true)}
              className="ml-auto flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-primary-foreground hover:opacity-90"
            >
              <Plus className="size-3" /> New
            </button>
          </div>

          {/* Filters */}
          <div className="space-y-2 border-b border-border bg-white px-3 py-2">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tickets…"
              className="w-full rounded-md border border-border bg-zinc-50 px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as TicketStatus | "")}
                className="flex-1 rounded border border-border bg-zinc-50 px-2 py-1 font-mono text-[10px] focus:outline-none"
              >
                <option value="">All statuses</option>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s.replace("_", " ")}</option>
                ))}
              </select>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as TicketPriority | "")}
                className="flex-1 rounded border border-border bg-zinc-50 px-2 py-1 font-mono text-[10px] focus:outline-none"
              >
                <option value="">All priorities</option>
                {PRIORITY_OPTIONS.map((p) => (
                  <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>
                ))}
              </select>
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto">
            {isLoading && (
              <div className="flex h-32 items-center justify-center">
                <div className="size-5 animate-spin rounded-full border-2 border-border border-t-primary" />
              </div>
            )}
            {isError && (
              <div className="flex flex-col items-center gap-2 p-6 text-center">
                <AlertCircle className="size-5 text-destructive" />
                <p className="text-xs text-muted-foreground">
                  Could not load tickets. Is the backend running?
                </p>
                <button onClick={() => refetch()} className="text-xs text-primary underline">
                  Retry
                </button>
              </div>
            )}
            {!isLoading && !isError && tickets.length === 0 && (
              <div className="flex flex-col items-center gap-2 p-8 text-center">
                <p className="text-sm font-semibold text-foreground">No tickets found</p>
                <p className="text-xs text-muted-foreground">
                  Try adjusting your filters.
                </p>
              </div>
            )}
            {tickets.map((t) => (
              <TicketRow
                key={t.id}
                ticket={t}
                selected={selectedId === t.id}
                onClick={() => setSelectedId(t.id)}
              />
            ))}
          </div>
        </div>

        {/* Right: thread */}
        <div className="flex min-w-0 flex-1 flex-col">
          {selectedId == null ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <div className="grid size-14 place-items-center rounded-2xl border border-border bg-white shadow-sm">
                <MessageSquare className="size-6 text-muted-foreground" />
              </div>
              <div>
                <p className="font-semibold text-foreground">Select a ticket</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Choose a ticket from the list to view the conversation.
                </p>
              </div>
            </div>
          ) : ticketLoading ? (
            <div className="flex h-full items-center justify-center">
              <div className="size-6 animate-spin rounded-full border-2 border-border border-t-primary" />
            </div>
          ) : ticket ? (
            <Thread ticket={ticket} />
          ) : null}
        </div>
      </div>
    </>
  );
}
