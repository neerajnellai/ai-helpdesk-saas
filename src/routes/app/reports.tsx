import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
} from "recharts";
import { ticketApi } from "../../lib/api/tickets";
import { customerApi } from "../../lib/api/customers";
import { AlertCircle } from "lucide-react";
import type { TicketStatus } from "../../lib/api/types";

export const Route = createFileRoute("/app/reports")({
  component: ReportsPage,
});

// ─── Config ──────────────────────────────────────────────────────────────────

const STATUS_COLORS: Record<TicketStatus, string> = {
  OPEN: "#22c55e",
  PENDING: "#f59e0b",
  ON_HOLD: "#94a3b8",
  RESOLVED: "#3b82f6",
  CLOSED: "#71717a",
};

const STATUS_LABELS: Record<TicketStatus, string> = {
  OPEN: "Open",
  PENDING: "Pending",
  ON_HOLD: "On Hold",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

// ─── Stat card ────────────────────────────────────────────────────────────────

function StatCard({
  label, value, sub, color = "text-foreground",
}: {
  label: string; value: number | string; sub?: string; color?: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-white p-5 shadow-sm">
      <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
        {label}
      </p>
      <p className={`mt-1.5 text-3xl font-bold tabular-nums ${color}`}>{value}</p>
      {sub && <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

// ─── Custom tooltip ───────────────────────────────────────────────────────────

function PieTooltip({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number }> }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-white px-3 py-2 shadow-md">
      <p className="font-mono text-xs font-bold">{payload[0].name}</p>
      <p className="text-sm text-muted-foreground">{payload[0].value} tickets</p>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function ReportsPage() {
  const {
    data: counts, isLoading: countsLoading, isError: countsError,
  } = useQuery({
    queryKey: ["ticket-counts"],
    queryFn: ticketApi.counts,
    refetchInterval: 60_000,
  });

  const {
    data: customersData, isLoading: custLoading,
  } = useQuery({
    queryKey: ["customers"],
    queryFn: () => customerApi.list(),
  });

  const {
    data: allTickets,
  } = useQuery({
    queryKey: ["tickets", "all"],
    queryFn: () => ticketApi.list({ size: 100 }),
  });

  if (countsLoading || custLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="size-6 animate-spin rounded-full border-2 border-border border-t-primary" />
      </div>
    );
  }

  if (countsError || !counts) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3">
        <AlertCircle className="size-6 text-destructive" />
        <p className="text-sm text-muted-foreground">
          Could not load reports. Is the backend running?
        </p>
      </div>
    );
  }

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const openCount = counts.OPEN ?? 0;
  const resolvedCount = counts.RESOLVED ?? 0;
  const closedCount = counts.CLOSED ?? 0;
  const resolutionRate =
    total > 0 ? Math.round(((resolvedCount + closedCount) / total) * 100) : 0;

  // Donut chart data
  const pieData = (Object.entries(counts) as [TicketStatus, number][])
    .filter(([, v]) => v > 0)
    .map(([status, value]) => ({
      name: STATUS_LABELS[status],
      value,
      color: STATUS_COLORS[status],
    }));

  // Priority breakdown bar chart from all tickets
  const tickets = allTickets?.content ?? [];
  const priorityCounts = tickets.reduce<Record<string, number>>(
    (acc, t) => { acc[t.priority] = (acc[t.priority] ?? 0) + 1; return acc; },
    {},
  );
  const priorityData = [
    { priority: "Urgent", count: priorityCounts.URGENT ?? 0, fill: "#ef4444" },
    { priority: "High", count: priorityCounts.HIGH ?? 0, fill: "#f59e0b" },
    { priority: "Medium", count: priorityCounts.MEDIUM ?? 0, fill: "#3b82f6" },
    { priority: "Low", count: priorityCounts.LOW ?? 0, fill: "#94a3b8" },
  ];

  // Channel breakdown
  const channelCounts = tickets.reduce<Record<string, number>>(
    (acc, t) => { acc[t.channel] = (acc[t.channel] ?? 0) + 1; return acc; },
    {},
  );
  const channelData = Object.entries(channelCounts).map(([channel, count]) => ({
    channel,
    count,
  }));

  const customerCount = customersData?.totalElements ?? 0;
  const activeCustomers = customersData?.content.filter((c) => c.openTickets > 0).length ?? 0;

  return (
    <div className="h-full overflow-y-auto">
      {/* Page header */}
      <div className="flex h-14 items-center border-b border-border bg-white px-6">
        <h1 className="font-mono text-xs font-bold uppercase tracking-widest text-foreground">
          Reports
        </h1>
        <span className="ml-2 rounded bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary">
          Live
        </span>
      </div>

      <div className="p-6 space-y-6">
        {/* Stat cards row */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Total Tickets" value={total} />
          <StatCard
            label="Open"
            value={openCount}
            sub="Need attention"
            color="text-green-600"
          />
          <StatCard
            label="Resolution Rate"
            value={`${resolutionRate}%`}
            sub={`${resolvedCount + closedCount} resolved`}
            color="text-blue-600"
          />
          <StatCard
            label="Customers"
            value={customerCount}
            sub={`${activeCustomers} with open tickets`}
          />
        </div>

        {/* Charts row */}
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Status donut */}
          <div className="rounded-xl border border-border bg-white p-5 shadow-sm">
            <p className="mb-4 font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Tickets by Status
            </p>
            {pieData.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No data</p>
            ) : (
              <div className="flex items-center gap-4">
                <ResponsiveContainer width={160} height={160}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={72}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {pieData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<PieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-2">
                  {pieData.map((entry) => (
                    <div key={entry.name} className="flex items-center gap-2">
                      <div
                        className="size-2.5 shrink-0 rounded-sm"
                        style={{ backgroundColor: entry.color }}
                      />
                      <span className="flex-1 text-xs text-foreground">{entry.name}</span>
                      <span className="font-mono text-xs font-bold text-foreground">
                        {entry.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Priority bar */}
          <div className="rounded-xl border border-border bg-white p-5 shadow-sm">
            <p className="mb-4 font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Tickets by Priority
            </p>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart
                data={priorityData}
                margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
                barSize={28}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
                <XAxis dataKey="priority" tick={{ fontSize: 10, fontFamily: "monospace" }} />
                <YAxis tick={{ fontSize: 10, fontFamily: "monospace" }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: "1px solid #e4e4e7",
                    fontSize: 11,
                    fontFamily: "monospace",
                  }}
                />
                <Bar dataKey="count" label={false}>
                  {priorityData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Channel breakdown */}
        {channelData.length > 0 && (
          <div className="rounded-xl border border-border bg-white p-5 shadow-sm">
            <p className="mb-4 font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Tickets by Channel
            </p>
            <ResponsiveContainer width="100%" height={140}>
              <BarChart
                data={channelData}
                margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
                barSize={32}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
                <XAxis dataKey="channel" tick={{ fontSize: 10, fontFamily: "monospace" }} />
                <YAxis tick={{ fontSize: 10, fontFamily: "monospace" }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: "1px solid #e4e4e7",
                    fontSize: 11,
                    fontFamily: "monospace",
                  }}
                />
                <Bar dataKey="count" fill="#6366f1" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Top customers by open tickets */}
        {customersData && customersData.content.some((c) => c.openTickets > 0) && (
          <div className="rounded-xl border border-border bg-white p-5 shadow-sm">
            <p className="mb-3 font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Customers with Open Tickets
            </p>
            <div className="divide-y divide-border">
              {customersData.content
                .filter((c) => c.openTickets > 0)
                .sort((a, b) => b.openTickets - a.openTickets)
                .map((c) => (
                  <div key={c.id} className="flex items-center gap-3 py-2.5">
                    <div className="size-7 grid shrink-0 place-items-center rounded-full bg-primary/10 font-mono text-[10px] font-bold text-primary">
                      {c.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{c.name}</p>
                      {c.company && (
                        <p className="truncate text-xs text-muted-foreground">{c.company}</p>
                      )}
                    </div>
                    <span className="rounded bg-green-100 px-2 py-0.5 font-mono text-xs font-bold text-green-700">
                      {c.openTickets} open
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
