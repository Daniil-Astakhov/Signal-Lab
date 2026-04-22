---
name: add-observability
description: Wire Prometheus metrics, structured logs and Sentry into a new or existing NestJS endpoint so it's ready for the Signal Lab verification walkthrough.
---

# add-observability

## When to Use

Use this skill whenever you are:

- Adding a new NestJS controller/service that users can hit.
- Modifying an existing endpoint and realizing it has no metric, no log,
  or no Sentry reporting.
- Reviewing a PR to check observability coverage before merge.

Do **not** use this skill for pure helper functions that have no
side effects and are not reachable from the API surface.

## Inputs

- The path of the new/changed feature (controller + service).
- Name of the domain noun, used in metric labels and log fields
  (e.g. `scenario`, `invoice`, `ingest`).

## Steps

### 1. Metrics

1. Open `apps/backend/src/observability/metrics.service.ts`.
2. Register new counters/histograms **in the constructor**. Follow the
   naming convention:
   - Counter: `<domain>_<action>_total`, labels `type` and `status`
     (kept low cardinality — no free text).
   - Histogram for latency: `<domain>_<action>_duration_seconds` with
     buckets `[0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10]`.
3. Inject `MetricsService` into the feature service; call
   `inc(...)` / `observe(...)` on success **and** failure branches.
4. Verify `curl localhost:3001/metrics | grep <metric>` shows the series
   after you trigger the endpoint once.

### 2. Logs

1. Inject `Logger` from `nestjs-pino` (`import { Logger } from "nestjs-pino";`).
2. Emit one structured line per branch, with a stable set of fields:
   - `info` on success (`${domain}Id`, `${domain}Type`, `duration`, `status`).
   - `warn` on expected 4xx (validation, business rejection).
   - `error` on unexpected 5xx (include `error` and let the filter capture
     the stack).
3. Keep the message short (`"scenario completed"`, `"ingest failed"`).
   Context belongs in fields, not in the message string.
4. Verify with Loki: `{app="signal-lab"} | json | ${domain}Type!=""` in
   Grafana → Explore.

### 3. Sentry

1. Guard with `if (process.env.SENTRY_DSN)` so local dev without DSN stays
   quiet.
2. Capture on hard failures:
   `Sentry.captureException(err, { tags: { ${domain}Type }, extra: { ${domain}Id, duration } })`.
3. Use `Sentry.addBreadcrumb({ category: "<domain>", level: "warning", … })`
   for validation errors — they don't deserve a new issue but they help
   debugging when a hard failure follows.

### 4. Acceptance checklist

Before marking the work done, confirm each item:

- [ ] `scenario_runs_total`-style counter increments on success and failure.
- [ ] Histogram captures latency even on failure paths.
- [ ] Each branch produces one JSON log line with the domain fields.
- [ ] 5xx triggers `Sentry.captureException` when DSN is set.
- [ ] Grafana dashboard query for the new metric returns non-empty data
      after a manual trigger.

## Examples

### Good

```ts
const start = Date.now();
try {
  const result = await doWork(dto);
  const duration = Date.now() - start;
  this.metrics.ingestTotal.inc({ type: dto.type, status: "completed" });
  this.metrics.ingestDuration.observe({ type: dto.type }, duration / 1000);
  this.logger.log({ ingestType: dto.type, ingestId: result.id, duration, status: "completed" }, "ingest completed");
  return result;
} catch (err) {
  const duration = Date.now() - start;
  this.metrics.ingestTotal.inc({ type: dto.type, status: "failed" });
  this.metrics.ingestDuration.observe({ type: dto.type }, duration / 1000);
  this.logger.error({ ingestType: dto.type, error: (err as Error).message, duration }, "ingest failed");
  if (process.env.SENTRY_DSN) {
    Sentry.captureException(err, { tags: { ingestType: dto.type } });
  }
  throw err;
}
```

### Bad (what this skill catches)

- `console.log("something happened")` — not structured, not shipped to Loki.
- A label with a user id: `labels: ["userId"]` — blows up Prometheus
  cardinality.
- Swallowing `catch (err) {}` — both metrics and Sentry miss the failure.

## Related artifacts

- `.cursor/rules/10-observability-conventions.mdc` — the baseline this skill
  enforces.
- `.cursor/commands/check-obs.md` — one-shot review command.
- `.cursor/hooks.json` — post-endpoint hook reminds you to invoke this skill.
