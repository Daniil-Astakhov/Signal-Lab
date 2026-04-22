# Signal Lab — Submission Checklist

## Репозиторий

- **URL**: `set after pushing this repository to a remote`
- **Ветка**: `main`
- **Время работы** (приблизительно): `~10` часов

## Запуск

```bash
# Команда запуска:
cp .env.example .env
docker compose up -d

# Команда проверки:
curl -sf http://localhost:3001/api/health
open http://localhost:3000

# Команда остановки:
docker compose down
```

**Предусловия**: Docker ≥ 24 (Compose v2). Optional: Node 20 for local dev.

## Стек — подтверждение использования

| Технология            | Используется? | Где посмотреть                                                                 |
| --------------------- | :-----------: | ------------------------------------------------------------------------------ |
| Next.js (App Router)  |       ✅      | `apps/frontend/src/app/*`                                                      |
| shadcn/ui             |       ✅      | `apps/frontend/src/components/ui/*`                                            |
| Tailwind CSS          |       ✅      | `apps/frontend/tailwind.config.ts`, `src/app/globals.css`                      |
| TanStack Query        |       ✅      | `apps/frontend/src/app/providers.tsx`, used in `scenario-runner.tsx`, `run-history.tsx`, `health-indicator.tsx` |
| React Hook Form       |       ✅      | `apps/frontend/src/components/scenario-runner.tsx`                             |
| NestJS                |       ✅      | `apps/backend/src/*`                                                           |
| PostgreSQL            |       ✅      | `docker-compose.yml` `postgres` service                                        |
| Prisma                |       ✅      | `apps/backend/prisma/schema.prisma`, `apps/backend/src/prisma/*`               |
| Sentry                |       ✅      | `apps/backend/src/main.ts`, `common/all-exceptions.filter.ts`, `scenarios/scenarios.service.ts` |
| Prometheus            |       ✅      | `apps/backend/src/observability/metrics.service.ts`, `observability/prometheus/prometheus.yml` |
| Grafana               |       ✅      | `observability/grafana/*`                                                      |
| Loki                  |       ✅      | `observability/loki/loki-config.yml` + `observability/promtail/promtail-config.yml` |

## Observability Verification

| Сигнал              | Как воспроизвести                                                                                                 | Где посмотреть результат                                   |
| ------------------- | ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Prometheus metric   | UI → "Success" → *Run scenario*                                                                                    | `curl localhost:3001/metrics \| grep scenario_runs_total`  |
| Grafana dashboard   | Same as above; wait ~20s                                                                                           | `http://localhost:3000/grafana` or `http://localhost:3002/d/signal-lab-overview/signal-lab-overview` |
| Loki log            | UI → any scenario                                                                                                  | Grafana Explore shortcut on homepage or `{app="signal-lab",component="backend"} \| json` |
| Sentry exception    | Set `SENTRY_DSN` in `.env`, restart backend, run `System error` scenario                                           | Sentry project dashboard (tag `scenarioType=system_error`) |
| Easter egg (teapot) | UI → "I'm a teapot (418)"                                                                                          | Response body has `signal: 42`; DB row has `metadata.easter=true` |

## Cursor AI Layer

### Custom Skills

| # | Skill name                    | Назначение                                                                               |
| - | ----------------------------- | ---------------------------------------------------------------------------------------- |
| 1 | `add-observability`           | Wire Prometheus metrics, pino logs and Sentry into a new/edited endpoint.                |
| 2 | `nestjs-endpoint`             | Scaffold a standard NestJS module (controller + service + DTO + Swagger).                |
| 3 | `shadcn-form`                 | Build a shadcn-based form with RHF + zod + TanStack mutation + sonner.                   |
| 4 | `prisma-migration`            | Safely change the Prisma schema, generate a migration, keep seed/tests in sync.          |
| 5 | `signal-lab-orchestrator`     | 7-phase PRD executor with `context.json`, subagents, resume and 80/20 fast/default split.|

### Commands

| # | Command          | Что делает                                                                 |
| - | ---------------- | --------------------------------------------------------------------------- |
| 1 | `/add-endpoint`  | Scaffold a new endpoint applying both `nestjs-endpoint` and `add-observability`. |
| 2 | `/check-obs`     | Read-only audit of an endpoint against the observability bar.              |
| 3 | `/run-prd`       | Kick off the orchestrator on a PRD file; resumes if an execution exists.   |
| 4 | `/health-check`  | Stack verification: containers + `/api/health` + `/metrics` + a scenario.  |

### Hooks

| # | Hook                             | Какую проблему решает                                                                                    |
| - | -------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 1 | `prisma-schema-reminder`         | Catches forgotten migrations after schema edits before they silently diverge.                            |
| 2 | `endpoint-observability-check`   | Warns when a freshly edited controller/service has no metric, log or Sentry call.                         |
| 3 | `secrets-guard` (pre-commit, blocking) | Blocks commits containing AWS keys, Sentry DSNs and Postgres URLs with real passwords.            |

### Rules

| # | Rule file                                | Что фиксирует                                                        |
| - | ---------------------------------------- | -------------------------------------------------------------------- |
| 1 | `rules/00-stack-constraints.mdc`         | Allowed and forbidden libraries across the repo.                     |
| 2 | `rules/10-observability-conventions.mdc` | Metric naming, label cardinality, pino log shape, Sentry discipline. |
| 3 | `rules/20-prisma-patterns.mdc`           | Prisma-only data access; migration etiquette; no raw SQL.            |
| 4 | `rules/30-frontend-patterns.mdc`         | TanStack Query + RHF + zod + shadcn primitives.                      |
| 5 | `rules/40-error-handling.mdc`            | HttpException on backend; `toast.error` on frontend.                 |
| 6 | `rules/50-infra-and-secrets.mdc`         | Compose as the single entrypoint; `.env.example` hygiene.            |

### Marketplace Skills

| # | Skill                                | Зачем подключён                                                   |
| - | ------------------------------------ | ----------------------------------------------------------------- |
| 1 | `nextjs-app-router-best-practices`   | Idiomatic Next 14 App Router boundaries and metadata.             |
| 2 | `shadcn-ui`                          | Correct shape of new shadcn primitives (CVA + Radix + `cn`).      |
| 3 | `tailwind-v4-shadcn`                 | Class ordering, dark-mode tokens, utility usage.                  |
| 4 | `nestjs-best-practices`              | Module/provider/controller layout, DI, filters, pipes.            |
| 5 | `prisma-orm`                         | Modeling, `select/include`, `$transaction`, migration workflow.   |
| 6 | `docker-expert`                      | Compose composition, healthchecks, volumes, multi-stage builds.   |
| 7 | `postgresql-table-design` (bonus)    | Index decisions, cardinality, JSONB vs columns.                   |

**Что закрыли custom skills, чего нет в marketplace**: Signal-Lab metric
names and log fields, our Sentry tag conventions, the orchestrator's
context economy and `context.json` shape, the exact API-client helpers in
`src/lib/api.ts`, the `nestjs-endpoint` recipe tying all conventions together.

## Orchestrator

- **Путь к skill**: `.cursor/skills/signal-lab-orchestrator/SKILL.md`
- **Путь к context file** (пример): `.execution/2026-04-22-1430-observability-demo/context.json`
- **Доп. артефакты примера**: `.execution/2026-04-22-1430-observability-demo/{analysis,plan,tasks,review,report}.md/json`
- **Сколько фаз**: 7 (analysis, codebase, planning, decomposition, implementation, review, report)
- **Какие задачи для fast model**: schema edits, DTO definitions, metric
  registration, log line addition, shadcn form templates, Grafana panel
  JSON — anything with a clear existing pattern. Target ≥80%.
- **Поддерживает resume**: да (жил в `context.json`, продолжает с
  `currentPhase`, не перевыполняет completed фазы).

## Скриншоты / видео

- [ ] UI приложения — `docs/screenshots/ui.png`
- [ ] Grafana dashboard с данными — `docs/screenshots/grafana.png`
- [ ] Loki logs — `docs/screenshots/loki.png`
- [ ] Sentry error — `docs/screenshots/sentry.png`

## Что не успел и что сделал бы первым при +4 часах

- Alerting rules on Prometheus (e.g. error-rate > 20% for 5 min) with
  Grafana Unified Alerting.
- E2E Playwright test driving the UI and asserting a Prometheus counter
  delta.
- Slim multi-stage production Dockerfiles (current ones use `npm run dev`
  with volume mounts for hot reload).
- Traces: OpenTelemetry → Tempo panel in Grafana. The backend already
  spans-friendly; Nest interceptors would be a small addition.

## Вопросы для защиты

1. **Почему именно такая декомпозиция skills?**
   Marketplace skills cover generic stack knowledge (Next, NestJS,
   Prisma, Tailwind). Our custom skills own Signal-Lab-specific decisions
   that would rot if left as rules: metric naming, the `add-observability`
   recipe, the orchestrator's phase contract. Rules are for invariants;
   skills are for procedures.

2. **Какие задачи подходят для малой модели и почему?**
   Anything with a deterministic template: DTO creation, metric
   registration, pino log line, shadcn field, migration scaffolding,
   Grafana panel JSON. They have a clear "shape" the decomposition phase
   captures, so the implementer only needs a few tokens of context.
   Default model is reserved for planning, trade-off analysis and
   reviews — places where judgment matters.

3. **Какие marketplace skills подключил, а какие заменил custom — и почему?**
   Replaced generic "API endpoint" recipes with `nestjs-endpoint` +
   `add-observability` because marketplace skills don't know we mandate
   Prometheus + Loki + Sentry per endpoint. Kept marketplace skills for
   language-level correctness (class-validator, Prisma relations, Tailwind
   utilities) because those don't need per-project tuning.

4. **Какие hooks реально снижают ошибки в повседневной работе?**
   `secrets-guard` (real blocker, catches AWS keys / DSNs / PG URLs) and
   `endpoint-observability-check` (catches the #1 regression: adding an
   endpoint without a metric). `prisma-schema-reminder` is the cheapest
   insurance: once a migration is missing, CI fails deep into the
   pipeline.

5. **Как orchestrator экономит контекст?**
   The main chat holds only the `context.json` path and phase name
   (~500 tokens). PRD reading, codebase scan and per-task implementation
   all happen in subagents whose transcripts don't return to the main
   context — only their artifact paths and a 3-line summary do. Add a
   100-task PRD and the main chat still fits in ~5k tokens.
