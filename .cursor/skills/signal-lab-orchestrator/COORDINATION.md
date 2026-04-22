# Orchestrator — subagent coordination

Exact prompts passed to each subagent. Copy-paste friendly.

## Phase 1 — analysis

- **Subagent**: `generalPurpose`
- **Model**: fast
- **Readonly**: true

Prompt:

> Read `<prdPath>`. Output a markdown file at
> `.execution/<executionId>/analysis.md` with sections:
> 1. **Goal** (≤2 sentences)
> 2. **Requirements** (numbered list, one line each)
> 3. **Acceptance criteria** (copied from the PRD if present)
> 4. **Constraints** (tech stack, time box, forbidden choices)
> 5. **Hidden or bonus signals** (anything like "attentive readers may
>    find…", a specific number, etc.)
> 6. **Open questions** (things the PRD leaves ambiguous)
>
> Do not copy the full PRD. Do not implement anything.

Return: the path to the artifact plus a 5-line summary.

## Phase 2 — codebase

- **Subagent**: `explore`
- **Model**: fast, readonly
- **Thoroughness**: quick

Prompt:

> Produce a one-page structural summary of the Signal Lab repo:
> - Directory layout (`apps/*`, `prisma/`, `observability/`, `.cursor/`).
> - Backend feature modules with file paths.
> - Frontend components/pages and how they call the API.
> - Observability wiring points: metrics service, pino setup, Sentry init.
>
> Focus on where new code would land. Do not read files that are obviously
> unrelated to the PRD.

Return: inline markdown (≤200 lines).

## Phase 3 — planning

- **Subagent**: `generalPurpose`
- **Model**: default

Prompt:

> You have `analysis.md` and the codebase summary from phase 2. Produce
> `.execution/<executionId>/plan.md`:
> - **Approach** (2–3 paragraphs).
> - **Phasing** (order of big chunks; e.g. schema → backend → UI → dashboards).
> - **Risks** (what could go wrong and how to mitigate).
> - **Out of scope** (things we deliberately don't do).
>
> Do not produce a task list yet — that's phase 4.

## Phase 4 — decomposition

- **Subagent**: `generalPurpose`
- **Model**: default

Prompt:

> Read `analysis.md` and `plan.md`. Write
> `.execution/<executionId>/tasks.json`:
>
> ```json
> [
>   {
>     "id": "t-01",
>     "title": "...",
>     "description": "...",         // 1–3 sentences
>     "skill": "prisma-migration",  // one of our custom skills or "ad-hoc"
>     "files": ["apps/backend/prisma/schema.prisma"],
>     "complexity": "low|medium|high",
>     "model": "fast|default",
>     "dependsOn": ["t-00"],
>     "status": "pending"
>   }
> ]
> ```
>
> Rules:
> - At least **80% of tasks** must be `fast`.
> - Tasks must be sorted so that dependencies come first.
> - Any task with `complexity: "high"` must be broken further until it is
>   at most `medium`.
> - Map each task to a custom skill when possible
>   (`add-observability`, `nestjs-endpoint`, `shadcn-form`, `prisma-migration`).

## Phase 5 — implementation

For each task whose dependencies are satisfied, spawn an implementer.

- **Subagent**: `generalPurpose`
- **Model**: `task.model` (fast or default)
- **Readonly**: false

Prompt:

> Implement task `<task.id>` as described below. Follow the referenced
> skill. Touch only the files listed in `task.files` unless you discover a
> required change — in that case, stop and report back instead of
> expanding scope.
>
> Task:
> <paste task JSON here>
>
> Context:
> - Custom skill: `.cursor/skills/<task.skill>/SKILL.md`
> - Stack constraints: `.cursor/rules/00-stack-constraints.mdc`
> - Observability bar: `.cursor/rules/10-observability-conventions.mdc`
>
> Acceptance:
> - Code compiles (`docker compose exec backend npm run build` or
>   `docker compose exec frontend npm run build`).
> - No new lint errors.
> - If this task adds an endpoint: metric, log, Sentry are wired.
>
> On success, write a 3-line note to
> `.execution/<executionId>/impl/<task.id>.md`.
> On failure, return the error message verbatim.

After each task: update `context.json` with the new status; increment
`completedTasks` or `failedTasks`. Save immediately — do not batch writes.

## Phase 6 — review

- **Subagent**: `explore`
- **Model**: fast, readonly

Prompt:

> Run a review against the acceptance criteria in `analysis.md`.
> Produce `.execution/<executionId>/review.md`:
>
> | Criterion | Status | Evidence (file / query) | Notes |
>
> For each failed criterion, suggest the smallest fix and mark the
> corresponding task back to `pending` in the orchestrator's mental model
> (the orchestrator will read your review and update `context.json`).
>
> Do not modify any files.

## Phase 7 — report

- **Subagent**: `generalPurpose`
- **Model**: fast

Prompt:

> Read `context.json`, `review.md` and all `impl/*.md` files. Produce
> `.execution/<executionId>/report.md` using the "Final report template"
> section of the orchestrator SKILL. Print the same content in the main
> chat. Mark `status: "completed"` in `context.json`.
