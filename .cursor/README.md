# Signal Lab — Cursor AI layer

This directory turns a new Cursor chat into a productive collaborator on
Signal Lab. Nothing here is generic: each artifact is scoped to the actual
conventions used by this repo.

## Rules (`rules/*.mdc`)

| File                                   | What it fixes                                   |
| -------------------------------------- | ----------------------------------------------- |
| `00-stack-constraints.mdc`             | Allowed libraries, forbidden ones (no Redux, no SWR, no TypeORM, etc.). |
| `10-observability-conventions.mdc`     | Metric naming, label cardinality, log shape, Sentry usage. |
| `20-prisma-patterns.mdc`               | Schema hygiene, migrations, `$transaction`, no raw SQL. |
| `30-frontend-patterns.mdc`             | TanStack Query + RHF + shadcn composition rules. |
| `40-error-handling.mdc`                | HttpException discipline on backend; `toast.error` on frontend. |
| `50-infra-and-secrets.mdc`             | `docker compose` as source of truth; `.env.example` hygiene. |

## Custom skills (`skills/*`)

| Skill                           | When to use                                               |
| ------------------------------- | --------------------------------------------------------- |
| `add-observability`             | Wiring metrics, structured logs and Sentry to an endpoint. |
| `nestjs-endpoint`               | Scaffold a new NestJS module (controller + service + DTO). |
| `shadcn-form`                   | Any form wired to a TanStack mutation.                    |
| `prisma-migration`              | Schema changes, migrations, client regeneration.          |
| `signal-lab-orchestrator`       | Execute a full PRD end-to-end via subagents with a persistent `context.json`. |

Every skill has:

- A `SKILL.md` with frontmatter and a "When to Use" section.
- Concrete Signal-Lab paths, not generic advice.
- A short acceptance checklist.

## Commands (`commands/*.md`)

| Command           | Purpose                                                         |
| ----------------- | --------------------------------------------------------------- |
| `/add-endpoint`   | Scaffold a NestJS endpoint, apply both `nestjs-endpoint` and `add-observability`. |
| `/check-obs`      | Read-only review: does this feature meet the observability bar? |
| `/run-prd`        | Kick off the orchestrator on a PRD file.                        |
| `/health-check`   | Verify the whole stack (containers + HTTP + metrics + dashboards). |

## Hooks (`hooks.json` + `scripts/*.sh`)

| Hook                           | Trigger                                                 | Why it exists                                                |
| ------------------------------ | ------------------------------------------------------- | ------------------------------------------------------------ |
| `prisma-schema-reminder`       | After edits to `apps/backend/prisma/schema.prisma`.     | Catches missing migrations before they reach CI.             |
| `endpoint-observability-check` | After edits to a `*.controller.ts` or `*.service.ts`.   | Warns when a new endpoint is missing metric / log / Sentry wiring. |
| `secrets-guard` (blocking)     | `beforeCommit`.                                         | Blocks commits containing AWS keys, Sentry DSNs, PG URLs with passwords. |

All scripts live in `scripts/`, are pure bash, and exit codes match the
`blocking` flag in `hooks.json`.

## Marketplace skills

See [`MARKETPLACE.md`](./MARKETPLACE.md). Seven skills cover the generic
parts of the stack (Next.js, shadcn, Tailwind, NestJS, Prisma, Docker,
PostgreSQL design). Everything Signal-Lab-specific lives in the custom
skills above.

## Orchestrator

`skills/signal-lab-orchestrator/` implements a 7-phase PRD executor that:

- Splits a PRD into **atomic tasks** (≥80% runnable on the fast model).
- Persists state in `.execution/<id>/context.json` so runs resume after
  interruption.
- Delegates every task to a subagent — the main chat never reads source
  files or PRD content directly. This keeps the main context ≤15k tokens
  regardless of PRD size.
- Retries failed tasks up to 3 times before marking them failed and
  moving on.

A committed example run lives at
`.execution/2026-04-22-1430-observability-demo/context.json` so you can
see the shape of state without running anything. The sibling files
`analysis.md`, `plan.md`, `tasks.json`, `review.md` and `report.md`
demonstrate a concrete execution trail.

## Using the AI layer from a fresh chat

In a new Cursor chat with this repo open, try any of:

- "Add a new endpoint `POST /api/webhooks` that stores an incoming event,
  exposes it in Swagger, and reports observability." — triggers
  `/add-endpoint` flow via the rules + custom skills.
- "Review the scenarios module for observability." — triggers `/check-obs`.
- "Execute PRD 003." — triggers `/run-prd prds/003_prd-cursor-ai-layer.md`.
- "Is the stack healthy?" — triggers `/health-check`.
