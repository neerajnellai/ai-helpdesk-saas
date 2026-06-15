import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Inbox,
  Sparkles,
  BarChart3,
  Bot,
  Globe2,
  ShieldCheck,
  MessageSquare,
  ArrowRight,
  Check,
  Mail,
  Phone,
  MessagesSquare,
  Workflow,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Patton Top Desk — Resolution at the speed of thought" },
      {
        name: "description",
        content:
          "The AI-native helpdesk that triages, drafts, and resolves customer support before your agents open the ticket.",
      },
      {
        property: "og:title",
        content: "Patton Top Desk — AI-native customer support",
      },
      {
        property: "og:description",
        content:
          "Omnichannel inbox, autonomous AI agents, and real-time analytics in one precision-engineered platform.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground selection:bg-primary/10">
      <Nav />
      <Hero />
      <LogoWall />
      <Channels />
      <Bento />
      <AgentShowcase />
      <Metrics />
      <Pricing />
      <CTA />
      <Footer />
    </div>
  );
}

function Nav() {
  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-6">
        <div className="flex items-center gap-8">
          <span className="font-mono text-sm font-bold uppercase italic tracking-tighter">
            Patton Top Desk
          </span>
          <div className="hidden gap-6 md:flex">
            {["Engine", "Intelligence", "Channels", "Pricing"].map((l) => (
              <a
                key={l}
                href={`#${l.toLowerCase()}`}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {l}
              </a>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Link
            to="/login"
            className="hidden text-sm font-medium sm:block"
          >
            Log In
          </Link>
          <Link
            to="/login"
            className="rounded-md bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:opacity-90 active:scale-95"
          >
            Start Free Trial
          </Link>
        </div>
      </div>
    </nav>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden pb-16 pt-20">
      <div className="pointer-events-none absolute inset-0 -z-10 [background:radial-gradient(60%_50%_at_50%_0%,color-mix(in_oklab,var(--primary)_12%,transparent),transparent_70%)]" />
      <div className="mx-auto max-w-7xl px-6">
        <div className="animate-reveal flex flex-col items-center text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-zinc-50 px-3 py-1">
            <span className="flex size-2 animate-pulse rounded-full bg-primary" />
            <span className="font-mono text-[10px] font-medium uppercase tracking-wide">
              v4.2 — Autonomous Agents now GA
            </span>
          </div>
          <h1 className="mb-6 max-w-4xl text-balance text-5xl font-extrabold tracking-tight md:text-7xl">
            Resolution at the speed of{" "}
            <span className="text-primary">thought.</span>
          </h1>
          <p className="mb-10 max-w-2xl text-pretty text-lg text-muted-foreground">
            The first helpdesk that understands context before your agents even
            open the ticket. Automated triaging, autonomous drafting, and
            instant resolution.
          </p>
          <div className="mb-16 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-transform hover:scale-[1.02] active:scale-95"
            >
              Start Free Trial <ArrowRight className="size-4" />
            </Link>
            <a
              href="#pricing"
              className="rounded-md border border-border bg-white px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-zinc-50"
            >
              Book a demo
            </a>
          </div>

          <ProductMockup />
        </div>
      </div>
    </section>
  );
}

function ProductMockup() {
  return (
    <div className="relative w-full max-w-5xl rounded-xl border border-border bg-zinc-50 p-2 shadow-2xl">
      <div className="relative overflow-hidden rounded-lg bg-white shadow-inner">
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          <div className="animate-scan h-1/4 w-full bg-gradient-to-b from-primary/25 to-transparent" />
        </div>
        <div className="flex h-[520px]">
          <aside className="hidden w-52 border-r border-border p-4 md:block">
            <div className="mb-6 font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Workspace
            </div>
            <div className="space-y-1">
              {[
                { label: "Inbox", active: true, count: 24 },
                { label: "Assigned", count: 8 },
                { label: "Pending", count: 3 },
                { label: "Resolved" },
                { label: "Spam" },
              ].map((i) => (
                <div
                  key={i.label}
                  className={`flex items-center justify-between rounded px-2 py-1.5 text-xs ${
                    i.active
                      ? "border-l-2 border-primary bg-primary/5 font-semibold text-foreground"
                      : "text-muted-foreground"
                  }`}
                >
                  <span>{i.label}</span>
                  {i.count != null && (
                    <span className="font-mono text-[10px]">{i.count}</span>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-8 border-t border-border pt-4">
              <div className="mb-3 font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Channels
              </div>
              {[Mail, MessageSquare, Phone, MessagesSquare].map((Icon, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 px-2 py-1.5 text-xs text-muted-foreground"
                >
                  <Icon className="size-3.5" />
                  <div className="h-2 w-20 rounded bg-zinc-100" />
                </div>
              ))}
            </div>
          </aside>
          <main className="flex-1 p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-mono text-xs font-bold uppercase tracking-widest">
                Inbox / Priority_Alpha
              </h2>
              <div className="flex gap-1.5">
                <div className="size-2 rounded-full bg-red-400" />
                <div className="size-2 rounded-full bg-amber-400" />
                <div className="size-2 rounded-full bg-emerald-400" />
              </div>
            </div>
            <div className="space-y-3">
              <TicketRow
                id="GC"
                title="Login issue in North America region"
                meta="GlobalCorp · High · 2 min ago"
                badge="AI DRAFT READY"
                highlight
              />
              <TicketRow
                id="VL"
                title="Refund request for order #8842"
                meta="Velocity · Medium · 14 min ago"
                badge="AUTO-RESOLVED"
              />
              <TicketRow
                id="OR"
                title="API rate limit clarification"
                meta="Orion Labs · Low · 1 hr ago"
              />
              <TicketRow
                id="NX"
                title="SSO setup with Okta"
                meta="Nexus · Medium · 2 hr ago"
                badge="ASSIGNED"
                subtle
              />
              <TicketRow
                id="SP"
                title="Billing question — Pro tier"
                meta="Sphere · Low · 3 hr ago"
                subtle
              />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

function TicketRow({
  id,
  title,
  meta,
  badge,
  highlight,
  subtle,
}: {
  id: string;
  title: string;
  meta: string;
  badge?: string;
  highlight?: boolean;
  subtle?: boolean;
}) {
  return (
    <div
      className={`group relative flex items-center justify-between rounded-md border border-border p-3.5 transition-colors hover:bg-zinc-50 ${
        highlight ? "ring-1 ring-primary/30" : ""
      } ${subtle ? "opacity-60" : ""}`}
    >
      <div className="flex items-center gap-3">
        <div className="grid size-8 place-items-center rounded bg-zinc-100 font-mono text-[10px] font-bold">
          {id}
        </div>
        <div>
          <div className="text-sm font-semibold">{title}</div>
          <div className="text-xs text-muted-foreground">{meta}</div>
        </div>
      </div>
      {badge && (
        <span
          className={`rounded px-2 py-1 font-mono text-[10px] font-semibold ${
            badge === "AI DRAFT READY"
              ? "bg-primary/10 text-primary"
              : badge === "AUTO-RESOLVED"
                ? "bg-emerald-500/10 text-emerald-600"
                : "bg-zinc-100 text-muted-foreground"
          }`}
        >
          {badge}
        </span>
      )}
    </div>
  );
}

function LogoWall() {
  const logos = [
    "GLOBALCORP",
    "VELOCITY",
    "ORION",
    "NEXUS",
    "SPHERE",
    "QUARTZ",
  ];
  return (
    <section className="border-y border-border bg-zinc-50/50 py-12">
      <div className="mx-auto max-w-7xl px-6">
        <p className="mb-8 text-center font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
          Trusted by world-class infrastructure teams
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
          {logos.map((l) => (
            <span
              key={l}
              className="font-mono text-sm font-bold tracking-tighter text-muted-foreground/60 transition-colors hover:text-foreground"
            >
              {l}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function Channels() {
  const items = [
    { icon: Mail, label: "Email" },
    { icon: MessageSquare, label: "Live Chat" },
    { icon: Phone, label: "Voice" },
    { icon: MessagesSquare, label: "Social" },
    { icon: Bot, label: "AI Bot" },
    { icon: Workflow, label: "Webhooks" },
  ];
  return (
    <section id="channels" className="py-20">
      <div className="mx-auto max-w-7xl px-6 text-center">
        <p className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
          One inbox · every channel
        </p>
        <h2 className="mx-auto mb-12 max-w-2xl text-balance text-3xl font-extrabold tracking-tight md:text-4xl">
          Meet customers wherever they are.
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
          {items.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="group flex flex-col items-center gap-3 rounded-xl border border-border bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"
            >
              <Icon className="size-5 text-muted-foreground transition-colors group-hover:text-primary" />
              <span className="text-xs font-semibold">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Bento() {
  return (
    <section id="intelligence" className="py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 max-w-2xl">
          <p className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            The engine
          </p>
          <h2 className="text-balance text-3xl font-extrabold tracking-tight md:text-5xl">
            Built for teams that refuse to wait on tickets.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-border bg-zinc-50 p-8 md:col-span-2">
            <div className="mb-6 inline-flex size-10 items-center justify-center rounded-lg bg-primary/10">
              <Sparkles className="size-5 text-primary" />
            </div>
            <h3 className="mb-2 text-2xl font-bold">Autonomous Resolution</h3>
            <p className="mb-10 max-w-md text-muted-foreground">
              Our AI agents handle 70% of routine inquiries without human
              intervention, maintaining 98% CSAT.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Stat value="1.2s" label="Avg Initial Response" />
              <Stat value="−84%" label="Ticket Volume Reduction" />
              <Stat value="98%" label="CSAT Maintained" />
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-border bg-primary p-8 text-primary-foreground">
            <div>
              <div className="mb-6 inline-flex size-10 items-center justify-center rounded-full bg-white/15">
                <Globe2 className="size-5" />
              </div>
              <h3 className="mb-2 text-2xl font-bold">Global Context</h3>
              <p className="text-primary-foreground/80">
                Patton Top Desk scans your entire documentation, Slack, and
                Jira in real time.
              </p>
            </div>
            <div className="mt-8 border-t border-white/20 pt-4 font-mono text-xs uppercase tracking-widest">
              Deployed to 12 regions
            </div>
          </div>

          <FeatureCard
            icon={Inbox}
            title="Unified Inbox"
            desc="Email, chat, social, voice — one queue, zero context-switching."
          />
          <FeatureCard
            icon={Workflow}
            title="No-code Automations"
            desc="Visual workflows route, escalate, and close tickets automatically."
          />
          <FeatureCard
            icon={BarChart3}
            title="Live Analytics"
            desc="Real-time dashboards on CSAT, resolution velocity, and SLA health."
          />
        </div>
      </div>
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex-1 rounded-lg border border-border bg-white p-6">
      <div className="text-4xl font-extrabold tracking-tighter">{value}</div>
      <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
    </div>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  desc,
}: {
  icon: typeof Inbox;
  title: string;
  desc: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-white p-8 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm">
      <div className="mb-5 inline-flex size-10 items-center justify-center rounded-lg bg-zinc-100">
        <Icon className="size-5 text-foreground" />
      </div>
      <h3 className="mb-2 text-lg font-bold">{title}</h3>
      <p className="text-sm text-muted-foreground">{desc}</p>
    </div>
  );
}

function AgentShowcase() {
  return (
    <section id="engine" className="border-y border-border bg-zinc-50/60 py-24">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-2">
        <div>
          <p className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            The reasoning engine
          </p>
          <h2 className="mb-6 text-balance text-3xl font-extrabold tracking-tight md:text-4xl">
            Not a chatbot. An autonomous teammate.
          </h2>
          <p className="mb-8 max-w-md text-muted-foreground">
            Patton Top Desk understands intent, connects to your CRM, billing,
            and order systems, and performs real actions — refunding orders,
            resetting tokens, upgrading subscriptions.
          </p>
          <ul className="space-y-3">
            {[
              "Cross-system data orchestration",
              "Multilingual support in 40+ languages",
              "Continuous learning from agent feedback",
              "Human handoff with full conversation context",
            ].map((f) => (
              <li key={f} className="flex items-start gap-3 text-sm">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-primary/20 bg-primary/10">
                  <Check className="size-3 text-primary" />
                </span>
                {f}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <div className="rounded-2xl border border-border bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <div className="grid size-7 place-items-center rounded-full bg-primary/10">
                  <Bot className="size-3.5 text-primary" />
                </div>
                <div className="text-xs font-semibold">PTD Agent</div>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-emerald-600">
                · Online
              </span>
            </div>
            <div className="space-y-3">
              <Msg from="user">Hi, I was double-charged on invoice #8842.</Msg>
              <Msg from="ai" thinking>
                Looking up invoice #8842 in Stripe…
              </Msg>
              <Msg from="ai">
                I found the duplicate charge. I've issued a $129 refund and
                emailed you a confirmation. Anything else?
              </Msg>
              <div className="flex items-center gap-2 pt-2">
                <div className="flex-1 rounded-md border border-border px-3 py-2 text-xs text-muted-foreground">
                  Type a message…
                </div>
                <button className="rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground">
                  Send
                </button>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-6 -left-6 hidden w-64 rounded-xl border border-border bg-white p-5 shadow-xl md:block">
            <div className="mb-2 flex items-center gap-2">
              <div className="size-2 rounded-full bg-emerald-500" />
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Auto-Resolved
              </span>
            </div>
            <p className="text-xs font-medium italic">
              "Refund processed for order #8842 — customer notified via email."
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Msg({
  from,
  children,
  thinking,
}: {
  from: "ai" | "user";
  children: React.ReactNode;
  thinking?: boolean;
}) {
  if (from === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-zinc-100 px-3 py-2 text-xs">
          {children}
        </div>
      </div>
    );
  }
  return (
    <div className="flex justify-start">
      <div
        className={`max-w-[80%] rounded-2xl rounded-bl-sm px-3 py-2 text-xs ${
          thinking
            ? "border border-dashed border-border bg-white text-muted-foreground"
            : "bg-primary/10 text-foreground"
        }`}
      >
        {thinking && <Sparkles className="mr-1 inline size-3 text-primary" />}
        {children}
      </div>
    </div>
  );
}

function Metrics() {
  const metrics = [
    { v: "50K+", l: "Support teams" },
    { v: "180M", l: "Tickets resolved" },
    { v: "99.99%", l: "Uptime SLA" },
    { v: "40+", l: "Languages" },
  ];
  return (
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-4">
          {metrics.map((m) => (
            <div key={m.l} className="bg-background p-8 text-center">
              <div className="text-4xl font-extrabold tracking-tighter md:text-5xl">
                {m.v}
              </div>
              <div className="mt-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {m.l}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  const tiers = [
    {
      name: "Starter",
      price: "$0",
      desc: "For small teams getting started.",
      features: [
        "Unlimited tickets",
        "Email + chat channels",
        "Basic automations",
        "Community support",
      ],
    },
    {
      name: "Growth",
      price: "$29",
      desc: "For scaling support operations.",
      features: [
        "Everything in Starter",
        "AI agent (1k resolutions)",
        "Workflow automations",
        "Analytics dashboards",
        "Priority support",
      ],
      featured: true,
    },
    {
      name: "Enterprise",
      price: "Custom",
      desc: "For mission-critical platforms.",
      features: [
        "Unlimited AI resolutions",
        "SSO + SCIM",
        "Custom data residency",
        "Dedicated CSM",
        "99.99% SLA",
      ],
    },
  ];
  return (
    <section id="pricing" className="py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 text-center">
          <p className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Pricing
          </p>
          <h2 className="text-balance text-3xl font-extrabold tracking-tight md:text-5xl">
            Pay per outcome, not per seat.
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {tiers.map((t) => (
            <div
              key={t.name}
              className={`rounded-2xl border p-8 ${
                t.featured
                  ? "border-primary bg-foreground text-background shadow-xl"
                  : "border-border bg-white"
              }`}
            >
              <div className="mb-1 font-mono text-[10px] font-bold uppercase tracking-widest opacity-70">
                {t.name}
              </div>
              <div className="mb-2 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold tracking-tighter">
                  {t.price}
                </span>
                {t.price !== "Custom" && (
                  <span className="text-sm opacity-60">/agent/mo</span>
                )}
              </div>
              <p
                className={`mb-6 text-sm ${t.featured ? "opacity-70" : "text-muted-foreground"}`}
              >
                {t.desc}
              </p>
              <Link
                to="/login"
                className={`mb-6 block w-full rounded-md px-4 py-2.5 text-center text-sm font-semibold transition-opacity hover:opacity-90 ${
                  t.featured
                    ? "bg-primary text-primary-foreground"
                    : "bg-foreground text-background"
                }`}
              >
                {t.price === "Custom" ? "Contact sales" : "Start free trial"}
              </Link>
              <ul className="space-y-2.5">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <Check
                      className={`mt-0.5 size-4 shrink-0 ${t.featured ? "text-primary" : "text-primary"}`}
                    />
                    <span className={t.featured ? "opacity-90" : ""}>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="px-6 pb-24">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-border bg-foreground p-12 text-background md:p-20">
        <div className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-primary/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 size-80 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <h2 className="mb-4 text-balance text-3xl font-extrabold tracking-tight md:text-5xl">
              Ship support that thinks ahead.
            </h2>
            <p className="text-background/70">
              Set up in under 10 minutes. No credit card required.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02]"
            >
              Start Free Trial <ArrowRight className="size-4" />
            </Link>
            <a
              href="#pricing"
              className="rounded-md border border-white/20 px-6 py-3 text-sm font-semibold text-background hover:bg-white/5"
            >
              Talk to sales
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border pb-8 pt-16">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-8 flex flex-col items-start justify-between gap-8 border-b border-border pb-12 md:flex-row md:items-end">
          <div className="max-w-md">
            <span className="mb-4 block font-mono text-xl font-bold uppercase italic tracking-tighter">
              Patton Top Desk
            </span>
            <p className="text-sm text-muted-foreground">
              Building the next generation of customer support. Engineered by
              Neeraj.
            </p>
          </div>
          <div className="flex flex-wrap gap-10 text-sm">
            <FooterCol
              title="Product"
              items={["Engine", "Channels", "AI Agent", "Analytics"]}
            />
            <FooterCol
              title="Company"
              items={["About", "Customers", "Careers", "Contact"]}
            />
            <FooterCol
              title="Resources"
              items={["Docs", "API", "Status", "Changelog"]}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          <span>© 2026 Patton Top Desk</span>
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-3.5" />
            <span>SOC 2 · GDPR · HIPAA</span>
          </div>
          <div className="flex gap-6">
            <a href="#">Terms</a>
            <a href="#">Privacy</a>
            <a href="#">Security</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <div className="mb-4 font-mono text-[10px] font-bold uppercase tracking-widest text-foreground">
        {title}
      </div>
      <ul className="space-y-2">
        {items.map((i) => (
          <li key={i}>
            <a
              href="#"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {i}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
