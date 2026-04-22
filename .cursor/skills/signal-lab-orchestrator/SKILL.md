---
name: signal-lab-orchestrator
description: Execute a Signal Lab PRD end-to-end via a 7-phase pipeline (analysis → scan → plan → decompose → implement → review → report). The main chat stays lightweight; every phase delegates to a subagent and persists state in `.execution/<id>/context.json`, so work can be resumed after any interruption.
---

# signal-lab-orchestrator

## When to Use

Use this skill when the user wants to **execute an entire PRD** from the
`prds/` directory (or any equivalent spec). Invoke it directly, or via the
`/run-prd` command.

Do **not** use this skill for:

- Small, single-file edits ("fix this typo") — just do it inline.
- Exploration / Q&A about the codebase — use the `explore` subagent.
- Work that doesn't have a PRD or a checklist — ask the user to write one
  first, or run a decomposition manually.

## Core principle — context economy

The main chat must stay under ~15k tokens total. To achieve that:

- **Never** load a full PRD into the main chat. The `analysis` subagent
  reads the PRD and returns only a structured summary.
- **Never** read source files in the main chat. The `codebase-scan` subagent
  produces a one-page structural summary.
- **Delegate atomic tasks** to the smallest possible subagent:
  `generalPurpose` (fast) for mechanical work, `generalPurpose` (default)
  for planning, `explore` (readonly) for reviews.
- The main chat holds the `context.json` path, the current phase, and
  progress counters — nothing else.

## Files and state

Per execution the orchestrator creates:

```
.execution/<executionId>/
├── context.json         # authoritative state
├── prd.snapshot.md      # copy of the PRD used (in case file changes)
├── analysis.md          # output of phase 1
├── plan.md              # output of phase 3
├── tasks.json           # atomic task list from phase 4
├── impl/<task-id>.md    # per-task implementer notes
├── review.md            # output of phase 6
└── report.md            # output of phase 7
```

`executionId` format: `YYYY-MM-DD-HHmm-<slug>` where `<slug>` is derived
from the PRD filename.

### Example `context.json`

```json
{
  "executionId": "2026-04-22-1430-observability-demo",
  "prdPath": "prds/002_prd-observability-demo.md",
  "status": "in_progress",
  "currentPhase": "implementation",
  "signal": 42,
  "phases": {
    "analysis":       { "status": "completed",  "artifact": ".execution/2026-04-22-1430-observability-demo/analysis.md" },
    "codebase":       { "status": "completed",  "artifact": "inline" },
    "planning":       { "status": "completed",  "artifact": ".execution/2026-04-22-1430-observability-demo/plan.md" },
    "decomposition":  { "status": "completed",  "artifact": ".execution/2026-04-22-1430-observability-demo/tasks.json" },
    "implementation": { "status": "in_progress", "completedTasks": 5, "totalTasks": 11, "failedTasks": 0 },
    "review":         { "status": "pending" },
    "report":         { "status": "pending" }
  },
  "tasks": [
    { "id": "t-01", "title": "Add ScenarioRun fields",      "skill": "prisma-migration",   "complexity": "low",  "model": "fast",    "status": "completed" },
    { "id": "t-02", "title": "Register scenario_runs_total", "skill": "add-observability", "complexity": "low",  "model": "fast",    "status": "completed" },
    { "id": "t-03", "title": "Implement /scenarios/run",     "skill": "nestjs-endpoint",   "complexity": "med",  "model": "default", "status": "in_progress" }
  ]
}
```

## Phases

| # | Phase          | What                                                   | Model   | Subagent type    |
|---|----------------|--------------------------------------------------------|---------|------------------|
| 1 | analysis       | Parse PRD → requirements, constraints, bonus hints.     | fast    | generalPurpose   |
| 2 | codebase       | One-page structural summary of the current repo.        | fast    | explore (readonly) |
| 3 | planning       | High-level approach, ordering, risks.                   | default | generalPurpose   |
| 4 | decomposition  | Atomic tasks with `skill`, `complexity`, `model`.       | default | generalPurpose   |
| 5 | implementation | Execute tasks in dependency order.                      | mixed   | generalPurpose   |
| 6 | review         | Readonly verification against acceptance criteria.      | fast    | explore (readonly) |
| 7 | report         | Final markdown report.                                  | fast    | generalPurpose   |

See `COORDINATION.md` for the exact prompts passed to each subagent.

## Model selection rules

| Characteristic                                               | Model   |
|--------------------------------------------------------------|---------|
| Single file, ≤50 LOC, existing pattern to copy               | fast    |
| Add a DTO / metric / log line / seed entry                   | fast    |
| Simple controller/service scaffold matching an existing one  | fast    |
| UI component that follows an existing shadcn pattern         | fast    |
| Planning, trade-off analysis, ordering of many tasks         | default |
| New cross-cutting abstraction (filter, interceptor, provider)| default |
| Multi-file refactor or schema redesign                       | default |
| Final review with trade-off commentary                       | default |

Target mix: **≥80% of tasks on `fast`, ≤20% on `default`**. If more than
20% of tasks land on `default`, the decomposition isn't atomic enough —
split further.

## Resume rules

On every invocation:

1. If the user passed `resume: true`, look for the most recent
   `.execution/*/context.json` with `status == "in_progress"`.
2. Otherwise, if an execution with the same PRD path is `in_progress`, ask
   the user: resume or start fresh.
3. Jump straight to `currentPhase`. Never redo completed phases.
4. Within `implementation`, only pick tasks whose `status` is `pending`
   and whose `dependsOn` have `status == "completed"`.

## Retry loop for a single task

```
attempt 1: run implementer subagent
  → success: mark completed, continue
  → failure: capture error → write to impl/<task-id>.md
attempt 2: run implementer with the error as feedback
  → success: mark completed
  → failure: capture
attempt 3: same
  → success: mark completed
  → failure: mark failed (does not block independent tasks)
```

## Final report template

The report phase writes `.execution/<id>/report.md` and prints the same
content. Shape:

```
Signal Lab PRD Execution — <PRD slug>

Tasks: <N> completed, <M> failed, <R> retries
Duration (wall clock): ~<minutes> min
Model usage: <n> fast, <m> default

Completed
  - ...
Failed
  - ...

Next steps
  - ...
```

## Anti-patterns

- Executing a task yourself in the main chat "because it's small".
- Inlining PRD text into your own prompts.
- Running all tasks as `default` model to "be safe" — that's what we test.
- Skipping the review phase to save time. The review catches 2–3 regressions
  on average.
- Rewriting `context.json` without reading it first (race with a previous
  run that may still be in progress).
