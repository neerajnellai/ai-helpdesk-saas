import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { submitPortalTicket, trackPortalTicket, type PortalTicket } from "../lib/portal";
import { ChatWidget } from "../components/ChatWidget";

export const Route = createFileRoute("/portal")({
  component: PortalPage,
});

const STATUS_STYLES: Record<PortalTicket["status"], string> = {
  OPEN: "bg-green-50 text-green-700 border-green-200",
  IN_PROGRESS: "bg-amber-50 text-amber-700 border-amber-200",
  RESOLVED: "bg-blue-50 text-blue-700 border-blue-200",
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function PortalPage() {
  const [tab, setTab] = useState<"submit" | "track">("submit");
  const [submitted, setSubmitted] = useState<PortalTicket | null>(null);
  const [trackId, setTrackId] = useState("");
  const [trackEmail, setTrackEmail] = useState("");
  const [tracked, setTracked] = useState<PortalTicket | null | "not-found">(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !subject.trim() || !description.trim()) return;
    const ticket = submitPortalTicket({ name: name.trim(), email: email.trim(), subject: subject.trim(), description: description.trim() });
    setSubmitted(ticket);
  }

  function handleTrack(e: React.FormEvent) {
    e.preventDefault();
    if (!trackId.trim() || !trackEmail.trim()) return;
    const result = trackPortalTicket(trackId.trim(), trackEmail.trim());
    setTracked(result ?? "not-found");
  }

  function resetSubmit() {
    setName("");
    setEmail("");
    setSubject("");
    setDescription("");
    setSubmitted(null);
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
          <span className="font-mono text-xs font-bold uppercase italic tracking-tighter text-foreground">
            Patton Top Desk
          </span>
          <div className="flex items-center gap-4">
            <Link to="/help" className="text-xs text-muted-foreground hover:text-foreground">Help Center</Link>
            <Link to="/login" className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90">Agent Login</Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-10">
        <div className="mb-6 rounded-2xl border border-border bg-white shadow-sm overflow-hidden">
          <div className="flex border-b border-border">
            {(["submit", "track"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 px-4 py-3 text-sm font-semibold transition-colors ${tab === t ? "bg-primary/5 text-primary border-b-2 border-primary" : "text-muted-foreground hover:bg-zinc-50"}`}
              >
                {t === "submit" ? "Submit a Request" : "Track a Request"}
              </button>
            ))}
          </div>

          <div className="p-6">
            {tab === "submit" ? (
              submitted ? (
                <div className="text-center space-y-4 py-4">
                  <div className="grid size-14 place-items-center rounded-2xl bg-green-50 border border-green-200 mx-auto">
                    <span className="text-2xl">✓</span>
                  </div>
                  <h2 className="text-lg font-bold text-foreground">Request submitted!</h2>
                  <p className="text-sm text-muted-foreground">Your reference ID is:</p>
                  <div className="inline-block rounded-xl border border-border bg-zinc-50 px-6 py-3">
                    <span className="font-mono text-lg font-bold tracking-widest text-foreground">{submitted.id}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Keep this ID to track your request.</p>
                  <div className="flex justify-center gap-3 pt-2">
                    <button onClick={resetSubmit} className="rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground hover:bg-zinc-50">
                      Submit another
                    </button>
                    <button
                      onClick={() => { setTrackId(submitted.id); setTrackEmail(submitted.email); setTab("track"); setTracked(null); }}
                      className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
                    >
                      Track this request
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h2 className="text-base font-bold text-foreground">Submit a Support Request</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Full Name *</label>
                      <input required value={name} onChange={(e) => setName(e.target.value)}
                        className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Email *</label>
                      <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Subject *</label>
                    <input required value={subject} onChange={(e) => setSubject(e.target.value)}
                      className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Description *</label>
                    <textarea required value={description} onChange={(e) => setDescription(e.target.value)} rows={5}
                      placeholder="Describe your issue in detail…"
                      className="w-full resize-none rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/20" />
                  </div>
                  <button type="submit" className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
                    Submit Request
                  </button>
                </form>
              )
            ) : (
              <div className="space-y-5">
                <h2 className="text-base font-bold text-foreground">Track Your Request</h2>
                <form onSubmit={handleTrack} className="space-y-4">
                  <div>
                    <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Reference ID *</label>
                    <input required value={trackId} onChange={(e) => setTrackId(e.target.value)}
                      placeholder="e.g. A1B2C3D4"
                      className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 font-mono text-sm uppercase focus:outline-none focus:ring-2 focus:ring-primary/20" />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Email *</label>
                    <input required type="email" value={trackEmail} onChange={(e) => setTrackEmail(e.target.value)}
                      className="w-full rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" />
                  </div>
                  <button type="submit" className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
                    Find Request
                  </button>
                </form>

                {tracked === "not-found" && (
                  <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                    No ticket found with that ID and email.
                  </div>
                )}

                {tracked && tracked !== "not-found" && (
                  <div className="rounded-xl border border-border bg-zinc-50 p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-foreground">{tracked.subject}</p>
                      <span className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${STATUS_STYLES[tracked.status]}`}>
                        {tracked.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="font-mono text-[10px] text-muted-foreground">Submitted {formatDate(tracked.submittedAt)}</p>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">{tracked.description}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
      <ChatWidget />
    </div>
  );
}
