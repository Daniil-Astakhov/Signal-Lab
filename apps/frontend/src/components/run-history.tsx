"use client";

import { useQuery } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { listRuns, ScenarioRun } from "@/lib/api";

function statusVariant(status: string): "success" | "destructive" | "warning" | "secondary" {
  if (status === "completed") return "success";
  if (status === "failed") return "destructive";
  return "secondary";
}

function typeVariant(type: string): "default" | "secondary" | "warning" {
  if (type === "slow_request") return "warning";
  if (type === "teapot") return "secondary";
  return "default";
}

function RunRow({ run }: { run: ScenarioRun }) {
  return (
    <li className="flex items-center justify-between gap-3 rounded-md border border-border bg-card/40 px-3 py-2.5">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Badge variant={typeVariant(run.type)}>{run.type}</Badge>
        <span className="truncate text-sm">
          {run.name || <span className="text-muted-foreground">—</span>}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground tabular-nums">
        <span>{run.duration ?? 0} ms</span>
        <span>{new Date(run.createdAt).toLocaleTimeString()}</span>
        <Badge variant={statusVariant(run.status)}>{run.status}</Badge>
      </div>
    </li>
  );
}

export function RunHistory() {
  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["runs"],
    queryFn: () => listRuns(20),
    refetchInterval: 5_000,
  });

  return (
    <Card className="w-full min-w-0 overflow-hidden">
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <div className="min-w-0">
          <CardTitle>Run history</CardTitle>
          <CardDescription>Latest 20 scenario runs (auto-refresh 5s)</CardDescription>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => refetch()}
          aria-label="Refresh"
        >
          <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : !data || data.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No runs yet. Trigger one from the form above.
          </p>
        ) : (
          <ul className="space-y-2">
            {data.map((run) => (
              <RunRow key={run.id} run={run} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
