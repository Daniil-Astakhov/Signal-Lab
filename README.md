# Signal Lab

> Observability playground: trigger scenarios from a button, watch the
> signals land in Prometheus, Loki, Grafana and Sentry.

This repo implements the
[Signal Lab — AI Engineer test assignment](https://github.com/NVBespalov/Signal-Lab/blob/main/ASSIGNMENT.md).
It bundles a Next.js front-end, a NestJS back-end, PostgreSQL, a full
observability stack (Prometheus + Grafana + Loki + Promtail) and a complete
Cursor AI layer (rules, skills, commands, hooks, orchestrator).

## Prerequisites

- Docker ≥ 24 with Compose v2 (`docker compose` subcommand).
- ~2 GB of free RAM.
- Optional: Node 20 + npm if you want to run apps outside Docker.

## Quick start

```bash
cp .env.example .env       # tweak if you want a real SENTRY_DSN
docker compose up -d
```

Once everything is up (about a minute on first run):

| Service           | URL                                          |
| ----------------- | -------------------------------------------- |
| Signal Lab UI     | http://localhost:3000                        |
| Frontend shortcut | http://localhost:3000/grafana                |
| Backend API       | http://localhost:3001/api                    |
| Swagger           | http://localhost:3001/api/docs               |
| Prometheus `/metrics` | http://localhost:3001/metrics            |
| Prometheus UI     | http://localhost:9090                        |
| Grafana           | http://localhost:3002  (`admin` / `admin`)   |
| Loki              | http://localhost:3100                        |

Shut everything down:

```bash
docker compose down              # keep data
docker compose down -v           # also wipe volumes
```

## 5-minute verification walkthrough

> Target: reviewer sees every signal within 5 minutes.

1. **Start** — `docker compose up -d`. Wait for `docker compose ps` to show
   every container as `running` / `healthy`.
2. **UI** — open `http://localhost:3000`. You should see the Signal Lab
   dashboard with a form, an auto-refreshing run history, and a panel of
   links.
3. **Success signal** — pick `Success (200)` and click *Run scenario*. A
   green badge appears in the history; toast says "Scenario success
   completed". Behind the scenes:
   - Prometheus: `scenario_runs_total{type="success",status="completed"}`
     increments.
   - Loki: new JSON line with `level="info"`, `scenarioType="success"`.
4. **Error signal** — pick `System error (500)`. The toast turns red; the
   row is red in history. Prometheus counts this under
   `status="failed"`. If `SENTRY_DSN` is set, the exception lands in
   Sentry with `tags.scenarioType="system_error"`.
5. **Latency signal** — pick `Slow request (2–5s)`. Watch the history row
   appear after a delay. Grafana's "Scenario latency p50/p95" panel grows
   a spike.
6. **Bonus — teapot** — pick `I'm a teapot (418)`. Response body is
   `{ "signal": 42, "message": "I'm a teapot", … }`. Metadata stored in DB:
   `metadata.easter = true`.
7. **Grafana** — open `http://localhost:3000/grafana` or
   `http://localhost:3002/d/signal-lab-overview/signal-lab-overview`.
   Both routes land directly on the provisioned dashboard.
8. **Loki explore** — use the homepage shortcut or open Grafana Explore and
   run `{app="signal-lab",component="backend"} | json`.

## Project layout

```
signal-lab/
├── apps/
│   ├── backend/         NestJS API — scenarios, metrics, logs, Sentry
│   └── frontend/        Next.js UI — RHF form, TanStack Query, shadcn
├── prds/                The 4 assignment PRDs used by `/run-prd`
├── observability/
│   ├── grafana/         provisioning + dashboards JSON
│   ├── loki/            Loki config
│   ├── promtail/        Docker log scraping
│   └── prometheus/      scrape config
├── docker-compose.yml   single entrypoint
├── .env.example
├── .cursor/             Cursor AI layer (rules, skills, commands, hooks)
├── .execution/          orchestrator state (committed example run + artifacts)
└── docs/screenshots/    placeholder directory for submission evidence
```

## Observability cheat sheet

- Prometheus: http://localhost:9090, try `rate(scenario_runs_total[1m])`.
- Grafana: http://localhost:3002 (anonymous Editor for frictionless Explore; `admin/admin` for full admin actions).
- Loki queries:
  - `{app="signal-lab"} | json | scenarioType="system_error"` — every failed run.
  - `{app="signal-lab", component="backend"} |= "scenario completed"` — success log lines.
- Sentry: set `SENTRY_DSN` in `.env`, then trigger `system_error`. The
  global `AllExceptionsFilter` captures with a stack trace; the service
  layer adds `tags.scenarioType` and a breadcrumb for validation errors.

## Backend at a glance

- `POST /api/scenarios` and `POST /api/scenarios/run` — equivalent bodies
  `{ type, name? }` where `type` is one
  of `success`, `validation_error`, `system_error`, `slow_request`,
  `teapot`.
- `GET  /api/scenarios/runs?limit=20` — latest runs.
- `GET  /api/health` — DB probe + service status.
- `GET  /metrics` — Prometheus text format (no `/api` prefix).
- `GET  /api/docs` — Swagger UI.

## Frontend at a glance

- `src/app/page.tsx` — single page composing three cards.
- `src/components/scenario-runner.tsx` — RHF + zod + TanStack mutation.
- `src/components/run-history.tsx` — polling `useQuery` with badges.
- `src/components/observability-links.tsx` — static link panel.
- `src/lib/api.ts` — the only place we talk to the backend.

## Cursor AI layer

Everything under `.cursor/` turns a fresh Cursor chat into a
knowledgeable collaborator. See [`.cursor/README.md`](./.cursor/README.md)
for the full tour.

Short version:

- **Rules** (`.cursor/rules/*.mdc`) — stack constraints, observability
  conventions, Prisma patterns, frontend patterns, error handling, infra.
- **Custom skills** (`.cursor/skills/*`) —
  `add-observability`, `nestjs-endpoint`, `shadcn-form`, `prisma-migration`,
  `signal-lab-orchestrator`.
- **Commands** (`.cursor/commands/*.md`) — `/add-endpoint`, `/check-obs`,
  `/run-prd`, `/health-check`.
- **Hooks** (`.cursor/hooks.json` + `.cursor/scripts/*.sh`) — schema-change
  reminder, post-endpoint observability check, pre-commit secrets guard.
- **Marketplace** (`.cursor/MARKETPLACE.md`) — 7 skills with the reason
  each is pulled in.
- **Orchestrator** (`.cursor/skills/signal-lab-orchestrator/`) — 7-phase
  PRD executor with `context.json`, resume and 80/20 fast/default model
  split. A committed example run plus its artifacts live in `.execution/`.

## Troubleshooting

- **Grafana shows "no data"** — give Prometheus ~20s to scrape, then trigger
  a scenario. Panels default to the last 30 min range.
- **Loki empty** — Promtail reads Docker container logs from the host
  socket. On Docker Desktop Mac/Windows this works by default; on Linux
  confirm `/var/lib/docker/containers` is readable.
- **Backend restart loop** — check `docker compose logs backend`. Most
  likely the database isn't ready yet; Compose will retry automatically.
- **Port conflicts** — override `*_PORT` variables in `.env`.

## Scripts reference

```bash
# Rebuild containers after changing Dockerfiles / package.json
docker compose up -d --build

# Run a Prisma migration (dev)
docker compose exec backend npx prisma migrate dev --name <change>

# Apply pending migrations against an existing DB
docker compose exec backend npx prisma migrate deploy

# Seed sample data
docker compose exec backend npm run seed

# Tail structured logs in pretty form
docker compose logs -f backend

# Trigger a scenario from the shell
curl -sX POST localhost:3001/api/scenarios/run \
  -H 'content-type: application/json' \
  -d '{"type":"success","name":"cli"}'

# Assignment-compatible alias
curl -sX POST localhost:3001/api/scenarios \
  -H 'content-type: application/json' \
  -d '{"type":"success","name":"cli"}'
```

## License

MIT — see `LICENSE` (add your own if you ship this externally).
