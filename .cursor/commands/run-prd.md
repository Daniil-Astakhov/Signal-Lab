---
name: run-prd
description: Execute a PRD via the Signal Lab orchestrator skill, delegating atomic tasks to the appropriate implementer subagents.
---

# /run-prd

Run a full PRD through the orchestrator.

Prompt:

> Invoke the `signal-lab-orchestrator` skill.
>
> Arguments:
> - `prdPath`: `<path to a PRD file, e.g. prds/002_prd-observability-demo.md>`
> - `resume`: if there is an existing `.execution/<id>/context.json` that's
>   marked `in_progress`, continue from its `currentPhase`. Otherwise start
>   a new execution.
>
> Rules:
> - The main chat stays lightweight. Do not paste PRD content into the main
>   conversation — read it in a subagent.
> - Use the `fast` model for mechanical tasks (scaffold, DTO, simple CRUD,
>   metric/log additions). Use the `default` model for planning,
>   decomposition and review.
> - After each phase, write the updated `context.json` and print a 3-line
>   status (phase, progress, next action).
> - On any subagent failure: retry up to 3 times with feedback, then mark
>   the task `failed` and continue with the next independent task.
>
> Finish with the orchestrator's final report.
