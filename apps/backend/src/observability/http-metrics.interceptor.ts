import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from "@nestjs/common";
import type { Request, Response } from "express";
import { Observable, tap } from "rxjs";

import { MetricsService } from "./metrics.service";

// Collapse high-cardinality paths like /api/scenarios/runs/abc123 → /api/scenarios/runs/:id
function normalizePath(path: string): string {
  return path
    .split("?")[0]
    .replace(/\/[a-f0-9]{20,}/gi, "/:id")
    .replace(/\/\d+/g, "/:id");
}

@Injectable()
export class HttpMetricsInterceptor implements NestInterceptor {
  constructor(private readonly metrics: MetricsService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const req = http.getRequest<Request>();
    const res = http.getResponse<Response>();
    const start = process.hrtime.bigint();
    const path = normalizePath(req.originalUrl || req.url || "unknown");
    const method = req.method;

    const finish = (statusCode: number) => {
      const durationSeconds =
        Number(process.hrtime.bigint() - start) / 1_000_000_000;
      this.metrics.httpRequestsTotal.inc({
        method,
        path,
        status_code: String(statusCode),
      });
      this.metrics.httpRequestDuration.observe({ method, path }, durationSeconds);
    };

    return next.handle().pipe(
      tap({
        next: () => finish(res.statusCode),
        error: (err: unknown) => {
          const status =
            err && typeof err === "object" && "status" in err
              ? Number((err as { status?: number }).status) || 500
              : 500;
          finish(status);
        },
      }),
    );
  }
}
