import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useRef, useEffect } from "react";
import {
  Mail, MessageSquare, Phone, Globe, Monitor, Code2,
  Clock, Tag as TagIcon, User, ChevronDown, Send, Lock,
  RefreshCw, AlertCircle, Zap, X, Timer, GitMerge, Sparkles,
} from "lucide-react";
import { ticketApi } from "../../lib/api/tickets";
import { userApi } from "../../lib/api/users";
import { getStoredAuth } from "../../lib/auth";
import { getCannedResponses } from "../../lib/canned-responses";
import { addTimeLog, getTimeLogs, formatMinutes, type TimeLog } from "../../lib/time-logs";
import type { MessageType, TicketResponse, TicketStatus } from "../../lib/api/types";
import { generateAIDraft } from "../../lib/ai.functions";

export const Route = createFileRoute("/app/inbox")({
  component: InboxPage,
});

// ─── Helpers ────────────────────────────────────────────────────────────────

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

const STATUS_OPTIONS: TicketStatus[] = [
  "OPEN", "PENDING", "ON_HOLD", "RESOLVED", "CLOSED",
];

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

function Avatar({ name, size = "sm" }: { name: string; size?: "sm" | "md" }) {
  const dim = size === "md" ? "size-8" : "size-6";
  const text = size === "md" ? "text-xs" : "text-[10px]";
  return (
    <div
      className={`${dim} grid shrink-0 place-items-center rounded-full bg-primary/10 font-mono ${text} font-bold text-primary`}
    >
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

// ─── Ticket list item ────────────────────────────────────────────────────────

function TicketRow({
  ticket,
  selected,
  onClick,
}: {
  ticket: TicketResponse;
  selected: boolean;
  onClick: () => void;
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

// ─── Canned response picker ──────────────────────────────────────────────────

function CannedPicker({ onSelect }: { onSelect: (body: string) => void }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const responses = getCannedResponses();

  const filtered = search
    ? responses.filter(
        (r) =>
          r.name.toLowerCase().includes(search.toLowerCase()) ||
          r.body.toLowerCase().includes(search.toLowerCase()),
      )
    : responses;

  useEffect(() => {
    if (!open) return;
    function handler(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => { setOpen((o) => !o); setSearch(""); }}
        title="Canned responses"
        className={`flex items-center gap-1 rounded-md px-2.5 py-1 font-mono text-[10px] font-bold uppercase transition-colors ${
          open
            ? "bg-primary/10 text-primary"
            : "text-muted-foreground hover:bg-zinc-100"
        }`}
      >
        <Zap className="size-2.5" />
        Canned
      </button>

      {open && (
        <div className="absolute bottom-full left-0 z-30 mb-1 w-80 rounded-xl border border-border bg-white shadow-xl">
          <div className="border-b border-border p-2">
            <input
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search responses…"
              className="w-full rounded-lg border border-border bg-zinc-50 px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <div className="max-h-60 overflow-y-auto">
            {filtered.length === 0 ? (
              <p className="p-4 text-center text-xs text-muted-foreground">
                {responses.length === 0
                  ? "No canned responses yet. Add them in Settings → Responses."
                  : "No matches."}
              </p>
            ) : (
              filtered.map((r) => (
                <button
                  key={r.id}
                  onClick={() => {
                    onSelect(r.body);
                    setOpen(false);
                    setSearch("");
                  }}
                  className="w-full border-b border-border px-3 py-2.5 text-left last:border-0 hover:bg-zinc-50"
                >
                  <p className="text-xs font-semibold text-foreground">{r.name}</p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] text-muted-foreground">
                    {r.body}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Time Log Modal ──────────────────────────────────────────────────────────

function TimeLogModal({
  ticketId, agentName, onClose, onLogged,
}: {
  ticketId: number; agentName: string; onClose: () => void; onLogged: (log: TimeLog) => void;
}) {
  const [hours, setHours] = useState("0");
  const [minutes, setMinutes] = useState("30");
  const [note, setNote] = useState("");

  function handleSubmit() {
    const total = (parseInt(hours) || 0) * 60 + (parseInt(minutes) || 0);
    if (total <= 0) return;
    const log = addTimeLog({ ticketId, minutes: total, note: note.trim(), agentName });
    onLogged(log);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-mono text-xs font-bold uppercase tracking-widest">Log Time</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="size-4" /></button>
        </div>
        <div className="space-y-4 p-5">
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Hours</label>
              <input type="number" min="0" max="24" value={hours} onChange={(e) => setHours(e.target.value)}
                className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" />
            </div>
            <div className="flex-1">
              <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Minutes</label>
              <input type="number" min="0" max="59" value={minutes} onChange={(e) => setMinutes(e.target.value)}
                className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" />
            </div>
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Note (optional)</label>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="What did you work on?"
              className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" />
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-border px-5 py-4">
          <button onClick={onClose} className="rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground hover:bg-zinc-50">Cancel</button>
          <button onClick={handleSubmit}
            disabled={(parseInt(hours)||0)*60+(parseInt(minutes)||0) <= 0}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-40">
            Log Time
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Merge Modal ─────────────────────────────────────────────────────────────

function MergeModal({ ticket, onClose }: { ticket: TicketResponse; onClose: () => void }) {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [targetId, setTargetId] = useState<number | null>(null);

  const { data: searchResults } = useQuery({
    queryKey: ["tickets", "merge-search", search],
    queryFn: () => ticketApi.list({ q: search, size: 8 }),
    enabled: search.length >= 1,
    staleTime: 5_000,
  });

  const merge = useMutation({
    mutationFn: async () => {
      if (!targetId) throw new Error("No target");
      await ticketApi.addMessage(ticket.id, {
        body: `This ticket was merged into #${targetId}.`,
        messageType: "NOTE",
      });
      await ticketApi.addMessage(targetId, {
        body: `Ticket #${ticket.id} ("${ticket.subject}") was merged into this thread.`,
        messageType: "NOTE",
      });
      await ticketApi.update(ticket.id, { status: "CLOSED" });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tickets"] });
      qc.invalidateQueries({ queryKey: ["ticket", ticket.id] });
      qc.invalidateQueries({ queryKey: ["ticket", targetId] });
      onClose();
    },
  });

  const results = (searchResults?.content ?? []).filter((t) => t.id !== ticket.id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest">Merge Ticket</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">#{ticket.id} will be closed and linked to the target.</p>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="size-4" /></button>
        </div>
        <div className="p-5 space-y-3">
          <input
            autoFocus value={search} onChange={(e) => { setSearch(e.target.value); setTargetId(null); }}
            placeholder="Search tickets by subject or customer…"
            className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          {results.length > 0 && (
            <div className="max-h-52 overflow-y-auto rounded-lg border border-border divide-y divide-border">
              {results.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTargetId(t.id)}
                  className={`w-full px-3 py-2.5 text-left transition-colors hover:bg-zinc-50 ${targetId === t.id ? "bg-primary/5 border-l-2 border-l-primary" : ""}`}
                >
                  <p className="text-xs font-semibold text-foreground">#{t.id} · {t.subject}</p>
                  <p className="text-[11px] text-muted-foreground">{t.customer.name} · {t.status}</p>
                </button>
              ))}
            </div>
          )}
          {search.length >= 1 && results.length === 0 && (
            <p className="py-3 text-center text-xs text-muted-foreground">No tickets found.</p>
          )}
          {merge.isError && (
            <p className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs text-destructive">Merge failed. Please try again.</p>
          )}
        </div>
        <div className="flex justify-end gap-2 border-t border-border px-5 py-4">
          <button onClick={onClose} className="rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground hover:bg-zinc-50">Cancel</button>
          <button
            onClick={() => merge.mutate()}
            disabled={!targetId || merge.isPending}
            className="flex items-center gap-1.5 rounded-lg bg-destructive px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-40"
          >
            <GitMerge className="size-3.5" />
            {merge.isPending ? "Merging…" : "Merge & Close"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Conversation thread ─────────────────────────────────────────────────────

function Thread({ ticket }: { ticket: TicketResponse }) {
  const qc = useQueryClient();
  const auth = getStoredAuth();
  const [tab, setTab] = useState<MessageType>("REPLY");
  const [body, setBody] = useState("");
  const [statusOpen, setStatusOpen] = useState(false);
  const [timeLogs, setTimeLogs] = useState<TimeLog[]>(() => getTimeLogs(ticket.id));
  const [showTimeLog, setShowTimeLog] = useState(false);
  const [showMerge, setShowMerge] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const totalMinutes = timeLogs.reduce((sum, l) => sum + l.minutes, 0);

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
    mutationFn: (status: TicketStatus) =>
      ticketApi.update(ticket.id, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ticket", ticket.id] });
      qc.invalidateQueries({ queryKey: ["tickets"] });
      setStatusOpen(false);
    },
  });

  const updateAssignee = useMutation({
    mutationFn: (assigneeId: number) =>
      ticketApi.update(ticket.id, { assigneeId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ticket", ticket.id] });
    },
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [ticket.messages?.length]);

  const messages = ticket.messages ?? [];

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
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

        {/* Status selector */}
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
                  <span
                    className={`inline-flex rounded border px-1 py-0.5 font-mono text-[9px] font-bold uppercase ${STATUS_STYLES[s]}`}
                  >
                    {s.replace("_", " ")}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Assignee */}
        <select
          value={ticket.assignee?.id ?? ""}
          onChange={(e) =>
            updateAssignee.mutate(Number(e.target.value))
          }
          className="rounded border border-border bg-white px-2 py-1 font-mono text-[10px] text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">Unassigned</option>
          {users?.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>

        <button onClick={() => setShowTimeLog(true)}
          className="flex items-center gap-1 rounded border border-border bg-white px-2 py-1 font-mono text-[10px] text-muted-foreground hover:bg-zinc-50">
          <Timer className="size-3" />
          {totalMinutes > 0 ? formatMinutes(totalMinutes) : "Log Time"}
        </button>

        {ticket.status !== "CLOSED" && (
          <button onClick={() => setShowMerge(true)}
            className="flex items-center gap-1 rounded border border-border bg-white px-2 py-1 font-mono text-[10px] text-muted-foreground hover:bg-zinc-50">
            <GitMerge className="size-3" />
            Merge
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
        {messages.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No messages yet.
          </p>
        )}
        {messages.map((msg) => {
          if (msg.messageType === "ACTIVITY") {
            return (
              <div
                key={msg.id}
                className="flex items-center gap-2 py-1"
              >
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
              <div
                key={msg.id}
                className="rounded-lg border border-amber-200 bg-amber-50 p-3"
              >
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
            <div
              key={msg.id}
              className={`flex gap-2.5 ${isAgent ? "flex-row-reverse" : ""}`}
            >
              <Avatar name={msg.senderName ?? "?"} />
              <div
                className={`max-w-[72%] rounded-xl px-3.5 py-2.5 ${
                  isAgent
                    ? "bg-primary text-primary-foreground"
                    : "bg-zinc-100 text-foreground"
                }`}
              >
                <p className="text-sm whitespace-pre-wrap leading-relaxed">
                  {msg.body}
                </p>
                <p
                  className={`mt-1 font-mono text-[9px] ${
                    isAgent ? "text-primary-foreground/60" : "text-muted-foreground"
                  }`}
                >
                  {msg.senderName} · {timeAgo(msg.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Reply composer */}
      <div className="border-t border-border bg-white p-4">
        <div className="mb-2 flex items-center gap-1">
          {(["REPLY", "NOTE"] as MessageType[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex items-center gap-1 rounded-md px-2.5 py-1 font-mono text-[10px] font-bold uppercase transition-colors ${
                tab === t
                  ? t === "NOTE"
                    ? "bg-amber-100 text-amber-700"
                    : "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-zinc-100"
              }`}
            >
              {t === "NOTE" && <Lock className="size-2.5" />}
              {t === "REPLY" && <Send className="size-2.5" />}
              {t}
            </button>
          ))}
          {tab === "REPLY" && (
            <div className="ml-auto flex items-center gap-1">
              <button
                onClick={async () => {
                  setAiLoading(true);
                  try {
                    const { draft } = await generateAIDraft({
                      data: {
                        subject: ticket.subject,
                        customerName: ticket.customer.name,
                        customerEmail: ticket.customer.email,
                        messages: (ticket.messages ?? []).map((m) => ({
                          senderType: m.senderType,
                          senderName: m.senderName ?? "",
                          body: m.body,
                          messageType: m.messageType,
                        })),
                      },
                    });
                    setBody(draft);
                  } catch {
                    // silently fail — user can retry
                  } finally {
                    setAiLoading(false);
                  }
                }}
                disabled={aiLoading}
                title="Generate AI draft reply"
                className="flex items-center gap-1 rounded-md px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-violet-600 transition-colors hover:bg-violet-50 disabled:opacity-50"
              >
                <Sparkles className="size-2.5" />
                {aiLoading ? "Drafting…" : "AI Draft"}
              </button>
              <CannedPicker onSelect={(text) => setBody(text)} />
            </div>
          )}
        </div>

        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={
            tab === "REPLY"
              ? "Write a reply to the customer…"
              : "Add an internal note (not visible to customer)…"
          }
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
            onClick={() => {
              if (body.trim()) sendMessage.mutate({ b: body.trim(), t: tab });
            }}
            disabled={!body.trim() || sendMessage.isPending}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            <Send className="size-3" />
            {sendMessage.isPending ? "Sending…" : tab === "NOTE" ? "Add Note" : "Send Reply"}
          </button>
        </div>
      </div>

      {showTimeLog && (
        <TimeLogModal
          ticketId={ticket.id}
          agentName={auth?.name ?? "Agent"}
          onClose={() => setShowTimeLog(false)}
          onLogged={(log) => setTimeLogs((prev) => [...prev, log])}
        />
      )}
      {showMerge && <MergeModal ticket={ticket} onClose={() => setShowMerge(false)} />}
    </div>
  );
}

// ─── Page ───────────────────────────────────────────────────────────────────

function InboxPage() {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["tickets", "inbox"],
    queryFn: () => ticketApi.list({ status: "OPEN", size: 50 }),
    refetchInterval: 30_000,
  });

  const { data: ticket, isLoading: ticketLoading } = useQuery({
    queryKey: ["ticket", selectedId],
    queryFn: () => ticketApi.get(selectedId!),
    enabled: selectedId != null,
  });

  const tickets = data?.content ?? [];
  const filtered = search
    ? tickets.filter(
        (t) =>
          t.subject.toLowerCase().includes(search.toLowerCase()) ||
          t.customer.name.toLowerCase().includes(search.toLowerCase()),
      )
    : tickets;

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left: ticket list */}
      <div className="flex w-80 shrink-0 flex-col border-r border-border">
        {/* Header */}
        <div className="flex h-14 items-center gap-3 border-b border-border bg-white px-4">
          <h1 className="font-mono text-xs font-bold uppercase tracking-widest text-foreground">
            Inbox
          </h1>
          {!isLoading && (
            <span className="rounded bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary">
              {filtered.length}
            </span>
          )}
          <button
            onClick={() => refetch()}
            className="ml-auto flex size-6 items-center justify-center rounded text-muted-foreground hover:bg-zinc-100 hover:text-foreground"
            title="Refresh"
          >
            <RefreshCw className="size-3.5" />
          </button>
        </div>

        {/* Search */}
        <div className="border-b border-border bg-white px-3 py-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search open tickets…"
            className="w-full rounded-md border border-border bg-zinc-50 px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary"
          />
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
              <button
                onClick={() => refetch()}
                className="text-xs text-primary underline"
              >
                Retry
              </button>
            </div>
          )}
          {!isLoading && !isError && filtered.length === 0 && (
            <div className="flex flex-col items-center gap-2 p-8 text-center">
              <p className="text-sm font-semibold text-foreground">All clear!</p>
              <p className="text-xs text-muted-foreground">
                No open tickets matching your search.
              </p>
            </div>
          )}
          {filtered.map((t) => (
            <TicketRow
              key={t.id}
              ticket={t}
              selected={selectedId === t.id}
              onClick={() => setSelectedId(t.id)}
            />
          ))}
        </div>
      </div>

      {/* Right: conversation thread */}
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
  );
}
