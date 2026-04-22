import { Injectable } from "@nestjs/common";
import {
  Counter,
  Histogram,
  Registry,
  collectDefaultMetrics,
} from "prom-client";

@Injectable()
export class MetricsService {
  public readonly registry = new Registry();

  public readonly scenarioRunsTotal: Counter<"type" | "status">;
  public readonly scenarioRunDuration: Histogram<"type">;
  public readonly httpRequestsTotal: Counter<"method" | "path" | "status_code">;
  public readonly httpRequestDuration: Histogram<"method" | "path">;

  constructor() {
    this.registry.setDefaultLabels({ app: "signal-lab" });
    collectDefaultMetrics({ register: this.registry });

    this.scenarioRunsTotal = new Counter({
      name: "scenario_runs_total",
      help: "Total number of scenario runs",
      labelNames: ["type", "status"],
      registers: [this.registry],
    });

    this.scenarioRunDuration = new Histogram({
      name: "scenario_run_duration_seconds",
      help: "Duration of scenario runs in seconds",
      labelNames: ["type"],
      buckets: [0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10],
      registers: [this.registry],
    });

    this.httpRequestsTotal = new Counter({
      name: "http_requests_total",
      help: "Total HTTP requests processed",
      labelNames: ["method", "path", "status_code"],
      registers: [this.registry],
    });

    this.httpRequestDuration = new Histogram({
      name: "http_request_duration_seconds",
      help: "HTTP request duration in seconds",
      labelNames: ["method", "path"],
      buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2, 5],
      registers: [this.registry],
    });
  }

  observeScenario(
    type: string,
    status: "completed" | "failed",
    durationMs: number,
  ): void {
    this.scenarioRunsTotal.inc({ type, status });
    this.scenarioRunDuration.observe({ type }, durationMs / 1000);
  }
}
