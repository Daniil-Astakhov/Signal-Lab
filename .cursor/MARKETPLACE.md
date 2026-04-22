# Marketplace skills used by Signal Lab

These skills are expected to be enabled in the Cursor marketplace for this
repository. They are chosen to cover the generic, well-known parts of the
stack so our **custom** skills can focus on Signal-Lab-specific wiring
(observability, orchestrator, etc.).

| # | Skill | Why we enable it | What it does not cover (and our custom skill that does) |
|---|-------|------------------|----------------------------------------------------------|
| 1 | `nextjs-app-router-best-practices` | Keeps Next.js 14 App Router usage idiomatic — server/client boundaries, `"use client"`, metadata, route handlers. | Does not know our `src/lib/api.ts` conventions or how we integrate TanStack Query with sonner toasts → covered by `shadcn-form`. |
| 2 | `shadcn-ui` | Helps the agent reach for existing primitives in `src/components/ui` and add new ones in the correct shape (CVA + Radix + `cn`). | Does not know how we wire forms to mutations → `shadcn-form`. |
| 3 | `tailwind-v4-shadcn` | Enforces Tailwind class ordering, dark mode via `class`, CSS variables for tokens. | Does not know our dark-by-default layout choice — that's a one-liner in `layout.tsx`. |
| 4 | `nestjs-best-practices` | Module/provider/controller layout, DI patterns, `ValidationPipe`, exception filters. | Does not know the Signal Lab observability bar → `add-observability` and `nestjs-endpoint`. |
| 5 | `prisma-orm` | Modeling, relations, `select`/`include`, `$transaction`, migration workflow. | Does not know our migration etiquette (two-step drops, seed sync) → `prisma-migration`. |
| 6 | `docker-expert` | Compose composition, healthchecks, volumes, multi-stage builds, `depends_on` semantics. | Does not know our env-var layout or that observability sidecars live under `observability/` → documented in `rules/50-infra-and-secrets.mdc`. |
| 7 | `postgresql-table-design` (bonus) | Index decisions, cardinality, JSONB vs columns. | Does not know that we prefer CUIDs and must keep `createdAt`/`updatedAt` → documented in `rules/20-prisma-patterns.mdc`. |

## Why custom skills and not more marketplace ones

- `add-observability` is product-specific (our metric names, log fields,
  Sentry tags) and changes as we add signals.
- `signal-lab-orchestrator` encodes our **context economy** decisions (which
  subagents, which model per task, our `context.json` shape). Marketplace
  skills are generic; they can't know our phases or file paths.
- `nestjs-endpoint` and `shadcn-form` are opinionated Signal-Lab recipes
  that glue the marketplace skills to our exact conventions.

## How to keep the list honest

When you add a feature and find the agent ignoring a rule:

1. Check whether a new marketplace skill would solve it.
2. If the rule is Signal-Lab-specific, promote it into an existing custom
   skill or write a new one — don't enable a marketplace skill for a
   single-project convention.
