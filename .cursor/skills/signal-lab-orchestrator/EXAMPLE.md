# Orchestrator — example run

This is a trimmed example of running the orchestrator on
`prds/002_prd-observability-demo.md`, from empty state to final report.

## 1. Kick-off

User message in a fresh chat:

> /run-prd prds/002_prd-observability-demo.md

Main chat reply (2 lines):

```
[orchestrator] starting execution 2026-04-22-1430-observability-demo
[orchestrator] phase 1/7: analysis (fast subagent)
```

## 2. Phase 1 — analysis

Subagent writes `analysis.md`. Main chat receives this summary only:

```
Goal: generate real observability signals on button press.
Requirements: 12 (F1..F9, walkthrough, acceptance).
Bonus: teapot scenario (HTTP 418, signal 42, metadata.easter=true).
Open questions: none critical.
Artifact: .execution/2026-04-22-1430-observability-demo/analysis.md
```

## 3. Phase 2 — codebase

`explore` subagent returns (inline, ≤200 lines):

```
apps/backend/src/
  scenarios/       ← controller + service already exist (PRD 001 scaffold)
  observability/   ← metrics service ready (counters + histograms stubbed)
  ...
apps/frontend/src/
  components/scenario-runner.tsx  ← form exists, missing slow_request + teapot
  ...
observability/grafana/dashboards/signal-lab-overview.json  ← base panels present
```

## 4. Phase 3 — planning

`plan.md`:

```
Approach
--------
Extend the scaffold incrementally: backend metrics first (so the dashboard
has data), then UI, then Grafana tuning. Sentry last because it requires a
real DSN that intervew may not have.

Phasing
-------
1. Metrics + logs (backend)
2. Sentry integration (backend)
3. UI runner + history (frontend)
4. Dashboard panels (grafana)
5. Easter egg path (teapot)

Risks
-----
- Loki/Promtail label cardinality if scenario IDs leak into labels.
- Grafana provisioning path mismatches on fresh clone.

Out of scope
------------
- Alerting rules, auth on the UI.
```

## 5. Phase 4 — decomposition (excerpt)

`tasks.json`:

```json
[
  { "id": "t-01", "title": "Register scenario_runs_total", "skill": "add-observability", "complexity": "low", "model": "fast", "dependsOn": [], "status": "pending" },
  { "id": "t-02", "title": "Register scenario_run_duration_seconds", "skill": "add-observability", "complexity": "low", "model": "fast", "dependsOn": ["t-01"], "status": "pending" },
  { "id": "t-03", "title": "Emit structured log per scenario branch", "skill": "add-observability", "complexity": "low", "model": "fast", "dependsOn": ["t-01"], "status": "pending" },
  { "id": "t-04", "title": "Capture 5xx to Sentry with tag scenarioType", "skill": "add-observability", "complexity": "medium", "model": "default", "dependsOn": ["t-03"], "status": "pending" },
  { "id": "t-05", "title": "Add slow_request + teapot to enum + service", "skill": "nestjs-endpoint", "complexity": "low", "model": "fast", "dependsOn": ["t-02"], "status": "pending" },
  { "id": "t-06", "title": "Runner form: add 5 types + loading state", "skill": "shadcn-form", "complexity": "low", "model": "fast", "dependsOn": ["t-05"], "status": "pending" },
  { "id": "t-07", "title": "History list with badges + auto-refresh", "skill": "shadcn-form", "complexity": "low", "model": "fast", "dependsOn": ["t-05"], "status": "pending" },
  { "id": "t-08", "title": "Grafana panel: error rate", "skill": "ad-hoc", "complexity": "low", "model": "fast", "dependsOn": ["t-02"], "status": "pending" }
]
```

Model mix: 7 fast / 1 default = **87.5% fast** — within target.

## 6. Phase 5 — implementation (stream)

Main chat log (one line per task, no task output inlined):

```
[t-01] completed (fast, 42s)
[t-02] completed (fast, 35s)
[t-03] completed (fast, 51s)
[t-04] attempt 1 failed: Sentry.captureException not found ...
[t-04] attempt 2 completed (default, 1m12s)
[t-05] completed (fast, 58s)
[t-06] completed (fast, 1m02s)
[t-07] completed (fast, 49s)
[t-08] completed (fast, 30s)
```

`context.json` updated after every line.

## 7. Phase 6 — review

`review.md`:

```
| Criterion | Status | Evidence |
|-----------|--------|----------|
| 4 scenario types work | ✅ | manual curl + UI |
| teapot is HTTP 418 | ✅ | curl shows signal: 42, metadata.easter |
| Sentry gets system_error | ⚠️  | only if SENTRY_DSN is set |
| Loki shows logs | ✅ | `{app="signal-lab"} | json` |
| Grafana dashboard has 3+ panels | ✅ | 6 panels |
```

## 8. Phase 7 — report

```
Signal Lab PRD Execution — observability-demo

Tasks: 8 completed, 0 failed, 1 retry (t-04)
Duration (wall clock): ~9 min
Model usage: 7 fast, 1 default

Completed
  - Metrics counters + histogram
  - Structured logs per branch
  - Sentry capture for 5xx
  - 5 scenario types (incl. teapot)
  - UI runner with all 5 types
  - History with badges
  - Grafana panels

Failed
  - (none)

Next steps
  - Set SENTRY_DSN in .env to enable Sentry verification.
  - Try `/check-obs` on any future endpoint before merging.
```

Execution marked `completed`.
