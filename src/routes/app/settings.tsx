import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  Settings, Users, Tag as TagIcon, UsersRound, Plus, Trash2, X, Check, Zap, Pencil,
} from "lucide-react";
import { userApi, teamApi, tagApi } from "../../lib/api/users";
import { getStoredAuth } from "../../lib/auth";
import {
  getCannedResponses, saveCannedResponse, deleteCannedResponse,
  type CannedResponse,
} from "../../lib/canned-responses";
import type { UserRole } from "../../lib/api/types";

export const Route = createFileRoute("/app/settings")({
  component: SettingsPage,
});

type Tab = "profile" | "agents" | "teams" | "tags" | "responses";

// ─── Profile tab ─────────────────────────────────────────────────────────────

function ProfileTab() {
  const qc = useQueryClient();
  const auth = getStoredAuth();
  const [name, setName] = useState(auth?.name ?? "");
  const [saved, setSaved] = useState(false);

  const update = useMutation({
    mutationFn: () => userApi.update(Number(auth?.id), { name }),
    onSuccess: () => {
      // Update localStorage session name
      if (auth) {
        const updated = { ...auth, name };
        localStorage.setItem("ptd_session", JSON.stringify(updated));
      }
      qc.invalidateQueries({ queryKey: ["users"] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
  });

  return (
    <div className="max-w-md space-y-6">
      <div>
        <h2 className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4">
          Profile
        </h2>
        <div className="space-y-4">
          <div>
            <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Display Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Email
            </label>
            <input
              value={auth?.email ?? ""}
              readOnly
              className="w-full rounded-lg border border-border bg-zinc-100 px-3 py-2.5 text-sm text-muted-foreground"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Role
            </label>
            <div className="rounded-lg border border-border bg-zinc-100 px-3 py-2.5 text-sm text-muted-foreground">
              {auth?.role}
            </div>
          </div>
          <button
            onClick={() => update.mutate()}
            disabled={!name.trim() || update.isPending}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-40"
          >
            {saved ? (
              <>
                <Check className="size-4" /> Saved!
              </>
            ) : update.isPending ? (
              "Saving…"
            ) : (
              "Save Changes"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Agents tab ───────────────────────────────────────────────────────────────

function NewAgentDialog({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const { data: teams } = useQuery({ queryKey: ["teams"], queryFn: teamApi.list });
  const [email, setEmail] = useState("");
  const [agentName, setAgentName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("AGENT");
  const [teamId, setTeamId] = useState("");
  const [error, setError] = useState("");

  const create = useMutation({
    mutationFn: () =>
      userApi.create({
        email, name: agentName, password, role,
        teamId: teamId ? Number(teamId) : undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["users"] });
      onClose();
    },
    onError: (e: Error) => setError(e.message),
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-mono text-xs font-bold uppercase tracking-widest">New Agent</h2>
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
                value={agentName}
                onChange={(e) => setAgentName(e.target.value)}
                className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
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
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Password *
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none"
              >
                <option value="AGENT">Agent</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Team
              </label>
              <select
                value={teamId}
                onChange={(e) => setTeamId(e.target.value)}
                className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none"
              >
                <option value="">No team</option>
                {teams?.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
          </div>
          {error && (
            <p className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}
        </div>
        <div className="flex justify-end gap-2 border-t border-border px-5 py-4">
          <button onClick={onClose} className="rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground hover:bg-zinc-50">
            Cancel
          </button>
          <button
            onClick={() => create.mutate()}
            disabled={!agentName.trim() || !email.trim() || !password.trim() || create.isPending}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-40"
          >
            {create.isPending ? "Creating…" : "Create Agent"}
          </button>
        </div>
      </div>
    </div>
  );
}

function AgentsTab() {
  const qc = useQueryClient();
  const auth = getStoredAuth();
  const [showNew, setShowNew] = useState(false);

  const { data: users, isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: userApi.list,
  });

  const deleteUser = useMutation({
    mutationFn: (id: number) => userApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });

  const isAdmin = auth?.role === "ADMIN";

  return (
    <>
      {showNew && <NewAgentDialog onClose={() => setShowNew(false)} />}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Agents ({users?.length ?? 0})
          </h2>
          {isAdmin && (
            <button
              onClick={() => setShowNew(true)}
              className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-primary-foreground hover:opacity-90"
            >
              <Plus className="size-3" /> New Agent
            </button>
          )}
        </div>
        {isLoading ? (
          <div className="flex h-24 items-center justify-center">
            <div className="size-5 animate-spin rounded-full border-2 border-border border-t-primary" />
          </div>
        ) : (
          <div className="space-y-2">
            {users?.map((u) => (
              <div key={u.id} className="flex items-center gap-3 rounded-xl border border-border bg-white p-3">
                <div className="size-8 grid shrink-0 place-items-center rounded-full bg-primary/10 font-mono text-sm font-bold text-primary">
                  {u.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-foreground">{u.name}</p>
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${
                        u.role === "ADMIN"
                          ? "bg-purple-100 text-purple-700"
                          : "bg-zinc-100 text-zinc-600"
                      }`}
                    >
                      {u.role}
                    </span>
                    {!u.active && (
                      <span className="rounded bg-red-100 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-red-700">
                        Inactive
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                  {u.teamName && (
                    <p className="text-[10px] text-muted-foreground">{u.teamName}</p>
                  )}
                </div>
                {isAdmin && String(u.id) !== auth?.id && (
                  <button
                    onClick={() => {
                      if (confirm(`Remove ${u.name}?`)) deleteUser.mutate(u.id);
                    }}
                    className="flex size-7 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-red-50 hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

// ─── Teams tab ────────────────────────────────────────────────────────────────

function TeamsTab() {
  const qc = useQueryClient();
  const auth = getStoredAuth();
  const [showForm, setShowForm] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [teamDesc, setTeamDesc] = useState("");
  const isAdmin = auth?.role === "ADMIN";

  const { data: teams, isLoading } = useQuery({
    queryKey: ["teams"],
    queryFn: teamApi.list,
  });

  const createTeam = useMutation({
    mutationFn: () => teamApi.create({ name: teamName, description: teamDesc || undefined }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["teams"] });
      setTeamName("");
      setTeamDesc("");
      setShowForm(false);
    },
  });

  const deleteTeam = useMutation({
    mutationFn: (id: number) => teamApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["teams"] }),
  });

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          Teams ({teams?.length ?? 0})
        </h2>
        {isAdmin && (
          <button
            onClick={() => setShowForm((s) => !s)}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-primary-foreground hover:opacity-90"
          >
            <Plus className="size-3" /> New Team
          </button>
        )}
      </div>

      {showForm && (
        <div className="mb-4 rounded-xl border border-border bg-white p-4 space-y-3">
          <input
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            placeholder="Team name"
            className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <input
            value={teamDesc}
            onChange={(e) => setTeamDesc(e.target.value)}
            placeholder="Description (optional)"
            className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <div className="flex gap-2">
            <button
              onClick={() => createTeam.mutate()}
              disabled={!teamName.trim() || createTeam.isPending}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-40"
            >
              {createTeam.isPending ? "Creating…" : "Create"}
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground hover:bg-zinc-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex h-24 items-center justify-center">
          <div className="size-5 animate-spin rounded-full border-2 border-border border-t-primary" />
        </div>
      ) : (
        <div className="space-y-2">
          {teams?.map((t) => (
            <div key={t.id} className="flex items-center gap-3 rounded-xl border border-border bg-white p-3">
              <div className="grid size-8 shrink-0 place-items-center rounded-full bg-zinc-100">
                <UsersRound className="size-4 text-zinc-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground">{t.name}</p>
                {t.description && (
                  <p className="text-xs text-muted-foreground">{t.description}</p>
                )}
                <p className="font-mono text-[10px] text-muted-foreground">
                  {t.memberCount} member{t.memberCount !== 1 ? "s" : ""}
                </p>
              </div>
              {isAdmin && (
                <button
                  onClick={() => {
                    if (confirm(`Delete team ${t.name}?`)) deleteTeam.mutate(t.id);
                  }}
                  className="flex size-7 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-red-50 hover:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Tags tab ─────────────────────────────────────────────────────────────────

const PRESET_COLORS = [
  "#ef4444", "#f59e0b", "#22c55e", "#3b82f6",
  "#8b5cf6", "#ec4899", "#14b8a6", "#f97316",
  "#6366f1", "#64748b",
];

function TagsTab() {
  const qc = useQueryClient();
  const auth = getStoredAuth();
  const [showForm, setShowForm] = useState(false);
  const [tagName, setTagName] = useState("");
  const [tagColor, setTagColor] = useState(PRESET_COLORS[0]);
  const isAdmin = auth?.role === "ADMIN";

  const { data: tags, isLoading } = useQuery({
    queryKey: ["tags"],
    queryFn: tagApi.list,
  });

  const createTag = useMutation({
    mutationFn: () => tagApi.create({ name: tagName, color: tagColor }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tags"] });
      setTagName("");
      setTagColor(PRESET_COLORS[0]);
      setShowForm(false);
    },
  });

  const deleteTag = useMutation({
    mutationFn: (id: number) => tagApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tags"] }),
  });

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          Tags ({tags?.length ?? 0})
        </h2>
        {isAdmin && (
          <button
            onClick={() => setShowForm((s) => !s)}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-primary-foreground hover:opacity-90"
          >
            <Plus className="size-3" /> New Tag
          </button>
        )}
      </div>

      {showForm && (
        <div className="mb-4 rounded-xl border border-border bg-white p-4 space-y-3">
          <input
            value={tagName}
            onChange={(e) => setTagName(e.target.value)}
            placeholder="Tag name (e.g. billing)"
            className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <div>
            <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Color
            </p>
            <div className="flex flex-wrap gap-2">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setTagColor(c)}
                  className={`size-6 rounded-full transition-transform hover:scale-110 ${
                    tagColor === c ? "ring-2 ring-offset-2 ring-foreground scale-110" : ""
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span
              className="flex items-center gap-1 rounded px-2 py-1 font-mono text-xs font-medium"
              style={{ backgroundColor: `${tagColor}20`, color: tagColor }}
            >
              <TagIcon className="size-3" />
              {tagName || "preview"}
            </span>
            <button
              onClick={() => createTag.mutate()}
              disabled={!tagName.trim() || createTag.isPending}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-40"
            >
              {createTag.isPending ? "Creating…" : "Create"}
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground hover:bg-zinc-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex h-24 items-center justify-center">
          <div className="size-5 animate-spin rounded-full border-2 border-border border-t-primary" />
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {tags?.map((t) => (
            <div
              key={t.id}
              className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5"
              style={{ borderColor: `${t.color}40`, backgroundColor: `${t.color}10` }}
            >
              <div className="size-2 rounded-full" style={{ backgroundColor: t.color }} />
              <span className="font-mono text-xs font-medium" style={{ color: t.color }}>
                {t.name}
              </span>
              {isAdmin && (
                <button
                  onClick={() => {
                    if (confirm(`Delete tag "${t.name}"?`)) deleteTag.mutate(t.id);
                  }}
                  className="ml-1 text-muted-foreground/60 hover:text-destructive"
                >
                  <X className="size-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Canned Responses tab ─────────────────────────────────────────────────────

function CannedResponsesTab() {
  const [responses, setResponses] = useState<CannedResponse[]>(() =>
    getCannedResponses(),
  );
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");

  function openNew() {
    setEditingId(null);
    setName("");
    setBody("");
    setShowForm(true);
  }

  function openEdit(r: CannedResponse) {
    setEditingId(r.id);
    setName(r.name);
    setBody(r.body);
    setShowForm(true);
  }

  function handleSave() {
    if (!name.trim() || !body.trim()) return;
    const cr: CannedResponse = {
      id: editingId ?? Date.now().toString(),
      name: name.trim(),
      body: body.trim(),
    };
    saveCannedResponse(cr);
    setResponses(getCannedResponses());
    setShowForm(false);
  }

  function handleDelete(id: string) {
    deleteCannedResponse(id);
    setResponses(getCannedResponses());
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          Canned Responses ({responses.length})
        </h2>
        <button
          onClick={openNew}
          className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-primary-foreground hover:opacity-90"
        >
          <Plus className="size-3" /> New Response
        </button>
      </div>

      {showForm && (
        <div className="mb-4 rounded-xl border border-border bg-white p-4 space-y-3">
          <div>
            <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Name / Shortcut *
            </label>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Greeting, Refund Approved, Follow-up…"
              className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Response Body *
            </label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={5}
              placeholder="Hi {{customer_name}}, thank you for reaching out…"
              className="w-full resize-none rounded-lg border border-border bg-zinc-50 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={!name.trim() || !body.trim()}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-40"
            >
              {editingId ? "Save Changes" : "Create"}
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground hover:bg-zinc-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {responses.length === 0 && !showForm ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center">
          <Zap className="mx-auto mb-2 size-5 text-muted-foreground" />
          <p className="text-sm font-semibold text-foreground">No canned responses yet</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Create templates to insert into replies with one click.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {responses.map((r) => (
            <div
              key={r.id}
              className="flex items-start gap-3 rounded-xl border border-border bg-white p-4"
            >
              <div className="grid size-8 shrink-0 place-items-center rounded-full bg-primary/10">
                <Zap className="size-3.5 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground">{r.name}</p>
                <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                  {r.body}
                </p>
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  onClick={() => openEdit(r)}
                  className="flex size-7 items-center justify-center rounded text-muted-foreground hover:bg-zinc-100 hover:text-foreground"
                >
                  <Pencil className="size-3.5" />
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Delete "${r.name}"?`)) handleDelete(r.id);
                  }}
                  className="flex size-7 items-center justify-center rounded text-muted-foreground hover:bg-red-50 hover:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "profile", label: "Profile", icon: <Settings className="size-3.5" /> },
  { id: "agents", label: "Agents", icon: <Users className="size-3.5" /> },
  { id: "teams", label: "Teams", icon: <UsersRound className="size-3.5" /> },
  { id: "tags", label: "Tags", icon: <TagIcon className="size-3.5" /> },
  { id: "responses", label: "Responses", icon: <Zap className="size-3.5" /> },
];

function SettingsPage() {
  const [tab, setTab] = useState<Tab>("profile");

  return (
    <div className="flex h-full overflow-hidden">
      {/* Sidebar nav */}
      <div className="w-44 shrink-0 border-r border-border bg-white">
        <div className="flex h-14 items-center border-b border-border px-4">
          <h1 className="font-mono text-xs font-bold uppercase tracking-widest text-foreground">
            Settings
          </h1>
        </div>
        <nav className="p-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors ${
                tab === t.id
                  ? "bg-primary/8 font-semibold text-primary"
                  : "text-muted-foreground hover:bg-zinc-100 hover:text-foreground"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto bg-zinc-50 p-8">
        {tab === "profile" && <ProfileTab />}
        {tab === "agents" && <AgentsTab />}
        {tab === "teams" && <TeamsTab />}
        {tab === "tags" && <TagsTab />}
        {tab === "responses" && <CannedResponsesTab />}
      </div>
    </div>
  );
}
