"use client";

import { useQuery } from "@tanstack/react-query";

import { Badge } from "@/components/ui/badge";
import { getHealth } from "@/lib/api";

export function HealthIndicator() {
  const { data, isError, isLoading } = useQuery({
    queryKey: ["health"],
    queryFn: getHealth,
    refetchInterval: 10_000,
  });

  if (isLoading) {
    return <Badge variant="secondary">checking…</Badge>;
  }
  if (isError || !data) {
    return <Badge variant="destructive">api offline</Badge>;
  }
  const ok = data.status === "ok";
  return (
    <div className="flex flex-col items-end gap-1">
      <Badge variant={ok ? "success" : "warning"}>
        api {data.status} · db {data.db}
      </Badge>
      <span className="text-[11px] text-muted-foreground">
        {new Date(data.timestamp).toLocaleTimeString()}
      </span>
    </div>
  );
}
