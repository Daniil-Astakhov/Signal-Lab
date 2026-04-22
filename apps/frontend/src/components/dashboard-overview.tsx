"use client";

import { useMemo } from "react";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Gauge,
  TimerReset,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  XAxis,
  YAxis,
} from "recharts";
import type {
  NameType,
  ValueType,
} from "recharts/types/component/DefaultTooltipContent";
import type { TooltipContentProps } from "recharts/types/component/Tooltip";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { listRuns, type ScenarioRun } from "@/lib/api";

type RechartsTooltipProps = TooltipContentProps<ValueType, NameType>;

type MetricTone = "emerald" | "amber" | "red" | "blue";

function metricToneClass(tone: MetricTone) {
  switch (tone) {
    case "emerald":
      return "bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-500/20";
    case "amber":
      return "bg-amber-500/10 text-amber-300 ring-1 ring-amber-500/20";
    case "red":
      return "bg-red-500/10 text-red-300 ring-1 ring-red-500/20";
    case "blue":
      return "bg-sky-500/10 text-sky-300 ring-1 ring-sky-500/20";
  }
}

function formatMs(value: number) {
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)} s`;
  }
  return `${Math.round(value)} ms`;
}

function formatShortTime(value: string) {
  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function MetricCard({
  title,
  value,
  hint,
  tone,
  icon: Icon,
}: {
  title: string;
  value: string;
  hint: string;
  tone: MetricTone;
  icon: typeof Activity;
}) {
  return (
    <Card className="bg-card/70">
      <CardContent className="flex items-start justify-between gap-4 p-5">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            {title}
          </p>
          <p className="text-2xl font-semibold tracking-tight">{value}</p>
          <p className="text-xs text-muted-foreground">{hint}</p>
        </div>
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${metricToneClass(tone)}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
  );
}

const latencyChartConfig = {
  duration: {
    label: "Latency",
    color: "hsl(198 93% 60%)",
  },
} satisfies ChartConfig;

function LatencyTrendChart({ runs }: { runs: ScenarioRun[] }) {
  const data = runs.map((run) => ({
    time: formatShortTime(run.createdAt),
    duration: run.duration ?? 0,
  }));

  if (!data.length) {
    return (
      <div className="flex h-[72px] items-center justify-center rounded-xl border border-dashed border-border/70 text-sm text-muted-foreground">
        No latency data yet
      </div>
    );
  }

  return (
    <ChartContainer
      config={latencyChartConfig}
      className="h-[220px] w-full rounded-xl border border-border/70 bg-card/40 p-2"
    >
      <AreaChart data={data} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
        <defs>
          <linearGradient id="fillDuration" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-duration)" stopOpacity={0.45} />
            <stop offset="95%" stopColor="var(--color-duration)" stopOpacity={0.05} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="time"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          minTickGap={24}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          width={44}
          tickFormatter={(value) => formatMs(Number(value))}
        />
        <ChartTooltip
          cursor={false}
          content={(props: RechartsTooltipProps) => (
            <ChartTooltipContent
              {...props}
              formatter={(value) => formatMs(Number(value))}
            />
          )}
        />
        <Area
          type="monotone"
          dataKey="duration"
          stroke="var(--color-duration)"
          fill="url(#fillDuration)"
          strokeWidth={3}
          dot={{ r: 3, fill: "var(--color-duration)" }}
          activeDot={{ r: 5 }}
        />
      </AreaChart>
    </ChartContainer>
  );
}

const scenarioMixConfig = {
  count: {
    label: "Runs",
    color: "hsl(262 83% 58%)",
  },
} satisfies ChartConfig;

function ScenarioMixChart({ runs }: { runs: ScenarioRun[] }) {
  const data = useMemo(() => {
    const counts = new Map<string, number>();
    for (const run of runs) {
      counts.set(run.type, (counts.get(run.type) || 0) + 1);
    }

    return [...counts.entries()]
      .map(([type, count]) => ({
        type: type.replaceAll("_", " "),
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [runs]);

  if (!data.length) {
    return (
      <div className="flex h-[240px] items-center justify-center rounded-xl border border-dashed border-border/70 text-sm text-muted-foreground">
        Scenario mix will appear after the first runs
      </div>
    );
  }

  return (
    <ChartContainer
      config={scenarioMixConfig}
      className="h-[240px] w-full rounded-xl border border-border/70 bg-card/40 p-2"
    >
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 20 }}>
        <CartesianGrid horizontal={false} />
        <XAxis type="number" hide />
        <YAxis
          dataKey="type"
          type="category"
          tickLine={false}
          axisLine={false}
          width={110}
        />
        <ChartTooltip
          cursor={false}
          content={(props: RechartsTooltipProps) => (
            <ChartTooltipContent {...props} hideLabel />
          )}
        />
        <Bar
          dataKey="count"
          fill="var(--color-count)"
          radius={8}
          barSize={24}
        >
          <LabelList
            dataKey="count"
            position="right"
            className="fill-foreground text-xs"
          />
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}

const signalStreamConfig = {
  success: {
    label: "Success",
    color: "hsl(142 71% 45%)",
  },
  slow_request: {
    label: "Slow request",
    color: "hsl(38 92% 50%)",
  },
  validation_error: {
    label: "Validation error",
    color: "hsl(24 95% 53%)",
  },
  system_error: {
    label: "System error",
    color: "hsl(0 84% 60%)",
  },
  teapot: {
    label: "Teapot",
    color: "hsl(262 83% 58%)",
  },
} satisfies ChartConfig;

function signalColor(type: string, status: string) {
  if (status === "failed" && type !== "validation_error") {
    return "hsl(0 84% 60%)";
  }

  switch (type) {
    case "success":
      return "hsl(142 71% 45%)";
    case "slow_request":
      return "hsl(38 92% 50%)";
    case "validation_error":
      return "hsl(24 95% 53%)";
    case "system_error":
      return "hsl(0 84% 60%)";
    case "teapot":
      return "hsl(262 83% 58%)";
    default:
      return "hsl(var(--primary))";
  }
}

function SignalStreamChart({ runs }: { runs: ScenarioRun[] }) {
  const data = runs.slice(0, 14).reverse().map((run, index) => ({
    name: `${index + 1}`,
    type: run.type,
    status: run.status,
    duration: run.duration ?? 0,
    fill: signalColor(run.type, run.status),
  }));

  if (!data.length) {
    return (
      <div className="flex h-[240px] items-center justify-center rounded-xl border border-dashed border-border/70 text-sm text-muted-foreground">
        Waiting for signal stream
      </div>
    );
  }

  return (
    <ChartContainer
      config={signalStreamConfig}
      className="h-[240px] w-full rounded-xl border border-border/70 bg-card/40 p-2"
    >
      <BarChart data={data} margin={{ left: 6, right: 6, top: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="name"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          width={44}
          tickFormatter={(value) => formatMs(Number(value))}
        />
        <ChartTooltip
          cursor={false}
          content={(props: RechartsTooltipProps) => (
            <ChartTooltipContent
              {...props}
              labelFormatter={(_, payload) => {
                const item = payload?.[0]?.payload;
                if (!item) return "Run";
                return `${String(item.type).replaceAll("_", " ")} · ${item.status}`;
              }}
              formatter={(value) => formatMs(Number(value))}
            />
          )}
        />
        <Bar dataKey="duration" radius={[8, 8, 0, 0]}>
          {data.map((item) => (
            <Cell key={`${item.name}-${item.type}`} fill={item.fill} />
          ))}
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}

export function DashboardOverview() {
  const { data, isLoading } = useQuery({
    queryKey: ["runs", "dashboard"],
    queryFn: () => listRuns(50),
    refetchInterval: 5_000,
  });

  const stats = useMemo(() => {
    const runs = data ?? [];
    const completed = runs.filter((run) => run.status === "completed");
    const failed = runs.filter((run) => run.status === "failed");
    const slow = runs.filter((run) => run.type === "slow_request");
    const durations = runs.map((run) => run.duration ?? 0);
    const totalDuration = durations.reduce((sum, value) => sum + value, 0);

    return {
      totalRuns: runs.length,
      successRate: runs.length ? Math.round((completed.length / runs.length) * 100) : 0,
      avgLatency: runs.length ? totalDuration / runs.length : 0,
      maxLatency: durations.length ? Math.max(...durations) : 0,
      failedRuns: failed.length,
      slowRuns: slow.length,
      sparklineRuns: runs.slice().reverse().slice(0, 18),
      mixRuns: runs,
      stripRuns: runs.slice().reverse(),
    };
  }, [data]);

  return (
    <section className="w-full min-w-0 space-y-6">
      <div className="flex min-w-0 items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold tracking-tight">Dashboard overview</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Live summary of the latest scenario activity from the homepage itself.
          </p>
        </div>
        <div className="shrink-0 text-xs text-muted-foreground">
          {isLoading ? "Loading telemetry…" : "Auto-refresh every 5 seconds"}
        </div>
      </div>

      <div className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total runs"
          value={String(stats.totalRuns)}
          hint="Last 50 scenario launches"
          tone="blue"
          icon={BarChart3}
        />
        <MetricCard
          title="Success rate"
          value={`${stats.successRate}%`}
          hint={`${stats.failedRuns} failed runs in the sample`}
          tone={stats.failedRuns > 0 ? "amber" : "emerald"}
          icon={Activity}
        />
        <MetricCard
          title="Average latency"
          value={formatMs(stats.avgLatency)}
          hint="Across completed and failed runs"
          tone="blue"
          icon={Gauge}
        />
        <MetricCard
          title="Max latency"
          value={formatMs(stats.maxLatency)}
          hint={`${stats.slowRuns} slow_request scenarios observed`}
          tone={stats.slowRuns > 0 ? "amber" : "red"}
          icon={TimerReset}
        />
      </div>

      <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)]">
        <Card className="bg-card/70">
          <CardHeader>
            <CardTitle>Latency trend</CardTitle>
            <CardDescription>
              Recent runs plotted as a proper shadcn chart with live tooltips.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <LatencyTrendChart runs={stats.sparklineRuns} />
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-border/70 bg-card/40 p-3">
                <p className="text-xs text-muted-foreground">Latest sample</p>
                <p className="mt-1 text-lg font-semibold">
                  {stats.sparklineRuns[stats.sparklineRuns.length - 1]
                    ? formatMs(stats.sparklineRuns[stats.sparklineRuns.length - 1].duration ?? 0)
                    : "—"}
                </p>
              </div>
              <div className="rounded-xl border border-border/70 bg-card/40 p-3">
                <p className="text-xs text-muted-foreground">Fastest</p>
                <p className="mt-1 text-lg font-semibold">
                  {stats.sparklineRuns.length
                    ? formatMs(
                        Math.min(...stats.sparklineRuns.map((run) => run.duration ?? 0)),
                      )
                    : "—"}
                </p>
              </div>
              <div className="rounded-xl border border-border/70 bg-card/40 p-3">
                <p className="text-xs text-muted-foreground">Alert hint</p>
                <p className="mt-1 flex items-center gap-2 text-sm font-medium">
                  <AlertTriangle className="h-4 w-4 text-amber-400" />
                  Review spikes above 2s
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/70">
          <CardHeader>
            <CardTitle>Scenario mix</CardTitle>
            <CardDescription>
              Which scenario types dominate the recent sample.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScenarioMixChart runs={stats.mixRuns} />
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card/70">
        <CardHeader>
          <CardTitle>Signal stream</CardTitle>
          <CardDescription>
            Compact bar strip of the latest runs. Color shows signal type, height shows latency.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            {Object.entries(signalStreamConfig).map(([key, item]) => (
              <div key={key} className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-[2px]"
                  style={{ backgroundColor: item.color }}
                />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
          <SignalStreamChart runs={stats.stripRuns} />
        </CardContent>
      </Card>
    </section>
  );
}
