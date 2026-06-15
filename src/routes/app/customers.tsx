import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  Users, Search, Plus, X, Building2, Mail, Phone,
  Ticket as TicketIcon, Clock, AlertCircle, RefreshCw,
  Tag as TagIcon,
} from "lucide-react";
import { customerApi } from "../../lib/api/customers";
import { ticketApi } from "../../lib/api/tickets";
import type { CustomerResponse, TicketStatus } from "../../lib/api/types";

export const Route = createFileRoute("/app/customers")({
  component: CustomersPage,
});

// ─── Helpers ─────────────────────────────────────────────────────────────────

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

function Avatar({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  const dim = size === "lg" ? "size-12" : size === "md" ? "size-8" : "size-6";
  const text = size === "lg" ? "text-lg" : size === "md" ? "text-sm" : "text-[10px]";
  return (
    <div
      className={`${dim} grid shrink-0 place-items-center rounded-full bg-primary/10 font-mono ${text} font-bold text-primary`}
    >
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

// ─── New customer dialog ──────────────────────────────────────────────────────

function NewCustomerDialog({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [error, setError] = useState("");

  const create = useMutation({
    mutationFn: () =>
      customerApi.create({ email, name, phone: phone || undefined, company: company || undefined }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["customers"] });
      onClose();
    },
    onError: (e: Error) => setError(e.message),
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-mono text-xs font-bold uppercase tracking-widest">
            New Customer
          </h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="size-4" />
          </button>
        </div>
        <div className="space-y-3 p-5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Name *
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Full name"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Email *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="email@example.com"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Company
              </label>
              <input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Acme Corp"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Phone
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="+1 555 0100"
              />
            </div>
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
            disabled={!name.trim() || !email.trim() || create.isPending}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-40"
          >
            {create.isPending ? "Creating…" : "Create Customer"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Customer row ─────────────────────────────────────────────────────────────

function CustomerRow({
  customer, selected, onClick,
}: {
  customer: CustomerResponse; selected: boolean; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full border-b border-border px-4 py-3 text-left transition-colors hover:bg-zinc-50 ${
        selected ? "bg-primary/5 border-l-2 border-l-primary" : ""
      }`}
    >
      <div className="flex items-center gap-3">
        <Avatar name={customer.name} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">{customer.name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {customer.company ? `${customer.company} · ` : ""}
            {customer.email}
          </p>
        </div>
        {customer.openTickets > 0 && (
          <span className="shrink-0 rounded bg-green-100 px-1.5 py-0.5 font-mono text-[9px] font-bold text-green-700">
            {customer.openTickets} open
          </span>
        )}
      </div>
    </button>
  );
}

// ─── Customer detail panel ────────────────────────────────────────────────────

function CustomerDetail({ customerId }: { customerId: number }) {
  const [editMode, setEditMode] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editCompany, setEditCompany] = useState("");
  const qc = useQueryClient();

  const { data: customer, isLoading } = useQuery({
    queryKey: ["customer", customerId],
    queryFn: () => customerApi.get(customerId),
  });

  const { data: ticketsData } = useQuery({
    queryKey: ["tickets", "customer", customerId],
    queryFn: () => ticketApi.list({ customerId, size: 20 }),
    enabled: !!customer,
  });

  const update = useMutation({
    mutationFn: () =>
      customerApi.update(customerId, {
        name: editName || undefined,
        phone: editPhone || undefined,
        company: editCompany || undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["customer", customerId] });
      qc.invalidateQueries({ queryKey: ["customers"] });
      setEditMode(false);
    },
  });

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="size-6 animate-spin rounded-full border-2 border-border border-t-primary" />
      </div>
    );
  }

  if (!customer) return null;

  function startEdit() {
    setEditName(customer!.name);
    setEditPhone(customer!.phone ?? "");
    setEditCompany(customer!.company ?? "");
    setEditMode(true);
  }

  const tickets = ticketsData?.content ?? [];

  return (
    <div className="h-full overflow-y-auto">
      {/* Profile header */}
      <div className="border-b border-border bg-white px-6 py-5">
        <div className="flex items-start gap-4">
          <Avatar name={customer.name} size="lg" />
          <div className="flex-1 min-w-0">
            {editMode ? (
              <div className="space-y-2">
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded border border-border bg-zinc-50 px-2 py-1 text-sm font-bold focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="Name"
                />
                <input
                  value={editCompany}
                  onChange={(e) => setEditCompany(e.target.value)}
                  className="w-full rounded border border-border bg-zinc-50 px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="Company"
                />
                <input
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full rounded border border-border bg-zinc-50 px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="Phone"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => update.mutate()}
                    disabled={update.isPending}
                    className="rounded-lg bg-primary px-3 py-1 font-mono text-[10px] font-bold uppercase text-primary-foreground hover:opacity-90 disabled:opacity-40"
                  >
                    {update.isPending ? "Saving…" : "Save"}
                  </button>
                  <button
                    onClick={() => setEditMode(false)}
                    className="rounded-lg border border-border px-3 py-1 font-mono text-[10px] text-muted-foreground hover:bg-zinc-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-foreground truncate">
                    {customer.name}
                  </h2>
                  <button
                    onClick={startEdit}
                    className="font-mono text-[10px] text-primary underline hover:opacity-80"
                  >
                    edit
                  </button>
                </div>
                {customer.company && (
                  <div className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
                    <Building2 className="size-3" />
                    {customer.company}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Contact info */}
        <div className="mt-4 space-y-1.5">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Mail className="size-3.5 shrink-0" />
            <span className="truncate">{customer.email}</span>
          </div>
          {customer.phone && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Phone className="size-3.5 shrink-0" />
              <span>{customer.phone}</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="size-3.5 shrink-0" />
            <span>Customer since {new Date(customer.createdAt).toLocaleDateString()}</span>
          </div>
        </div>

        {/* Stats row */}
        <div className="mt-4 flex gap-4">
          <div className="text-center">
            <p className="text-xl font-bold text-foreground">{tickets.length}</p>
            <p className="font-mono text-[10px] text-muted-foreground uppercase">Total</p>
          </div>
          <div className="text-center">
            <p className="text-xl font-bold text-green-600">{customer.openTickets}</p>
            <p className="font-mono text-[10px] text-muted-foreground uppercase">Open</p>
          </div>
          <div className="text-center">
            <p className="text-xl font-bold text-blue-600">
              {tickets.filter((t) => t.status === "RESOLVED").length}
            </p>
            <p className="font-mono text-[10px] text-muted-foreground uppercase">Resolved</p>
          </div>
        </div>
      </div>

      {/* Ticket history */}
      <div className="px-6 py-4">
        <h3 className="mb-3 font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          Ticket History
        </h3>
        {tickets.length === 0 ? (
          <p className="text-sm text-muted-foreground">No tickets yet.</p>
        ) : (
          <div className="space-y-2">
            {tickets.map((t) => (
              <div
                key={t.id}
                className="rounded-lg border border-border bg-white p-3 hover:bg-zinc-50"
              >
                <div className="flex items-start gap-2">
                  <div
                    className={`mt-1.5 size-2 shrink-0 rounded-full ${PRIORITY_DOT[t.priority]}`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span
                        className={`inline-flex rounded border px-1 py-0.5 font-mono text-[9px] font-bold uppercase ${STATUS_STYLES[t.status]}`}
                      >
                        {t.status.replace("_", " ")}
                      </span>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        #{t.id}
                      </span>
                    </div>
                    <p className="truncate text-sm font-medium text-foreground">
                      {t.subject}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <Clock className="size-2.5 text-muted-foreground" />
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {timeAgo(t.updatedAt)}
                      </span>
                      {t.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag.id}
                          className="flex items-center gap-0.5 rounded px-1 py-0.5 font-mono text-[9px]"
                          style={{ backgroundColor: `${tag.color}20`, color: tag.color }}
                        >
                          <TagIcon className="size-2" />
                          {tag.name}
                        </span>
                      ))}
                    </div>
                  </div>
                  {t.messageCount > 0 && (
                    <div className="flex items-center gap-1 font-mono text-[10px] text-muted-foreground">
                      <TicketIcon className="size-3" />
                      {t.messageCount}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function CustomersPage() {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [showNew, setShowNew] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["customers", search],
    queryFn: () => customerApi.list(search || undefined),
  });

  const customers = data?.content ?? [];

  return (
    <>
      {showNew && <NewCustomerDialog onClose={() => setShowNew(false)} />}
      <div className="flex h-full overflow-hidden">
        {/* Left: customer list */}
        <div className="flex w-72 shrink-0 flex-col border-r border-border">
          <div className="flex h-14 items-center gap-2 border-b border-border bg-white px-4">
            <h1 className="font-mono text-xs font-bold uppercase tracking-widest text-foreground">
              Customers
            </h1>
            {!isLoading && (
              <span className="rounded bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary">
                {data?.totalElements ?? 0}
              </span>
            )}
            <button
              onClick={() => refetch()}
              className="flex size-6 items-center justify-center rounded text-muted-foreground hover:bg-zinc-100"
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

          <div className="border-b border-border bg-white px-3 py-2">
            <div className="flex items-center gap-2 rounded-md border border-border bg-zinc-50 px-2.5">
              <Search className="size-3.5 text-muted-foreground" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customers…"
                className="flex-1 bg-transparent py-1.5 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
              />
            </div>
          </div>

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
                  Could not load customers.
                </p>
                <button onClick={() => refetch()} className="text-xs text-primary underline">
                  Retry
                </button>
              </div>
            )}
            {!isLoading && !isError && customers.length === 0 && (
              <div className="flex flex-col items-center gap-2 p-8 text-center">
                <Users className="size-6 text-muted-foreground" />
                <p className="text-sm font-semibold text-foreground">No customers yet</p>
                <button
                  onClick={() => setShowNew(true)}
                  className="mt-1 text-xs text-primary underline"
                >
                  Add your first customer
                </button>
              </div>
            )}
            {customers.map((c) => (
              <CustomerRow
                key={c.id}
                customer={c}
                selected={selectedId === c.id}
                onClick={() => setSelectedId(c.id)}
              />
            ))}
          </div>
        </div>

        {/* Right: detail */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {selectedId == null ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <div className="grid size-14 place-items-center rounded-2xl border border-border bg-white shadow-sm">
                <Users className="size-6 text-muted-foreground" />
              </div>
              <div>
                <p className="font-semibold text-foreground">Select a customer</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Choose a customer from the list to view their profile and tickets.
                </p>
              </div>
            </div>
          ) : (
            <CustomerDetail customerId={selectedId} />
          )}
        </div>
      </div>
    </>
  );
}
