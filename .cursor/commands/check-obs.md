---
name: check-obs
description: Review a feature or PR and report whether observability (metrics, logs, Sentry) meets the Signal Lab bar.
---

# /check-obs

Run a read-only review of an endpoint or a recent diff.

Prompt:

> Act as an observability reviewer.
>
> 1. Identify the endpoint(s) in scope. If the user did not name them,
>    inspect the most recent git diff against `main`.
> 2. For each endpoint, check the `add-observability` skill acceptance
>    criteria:
>    - Is there a Prometheus counter and a histogram?
>    - Is every branch (success, 4xx, 5xx) covered?
>    - Are labels low cardinality (no IDs, emails, URLs)?
>    - Is there a structured pino log with domain fields per branch?
>    - Does 5xx flow into Sentry (guarded by `SENTRY_DSN`)?
>    - Does Grafana have a panel or query that would show the new signal?
>
> 3. Output a markdown table with columns:
>    `Endpoint | Metric ✅/❌ | Log ✅/❌ | Sentry ✅/❌ | Notes`.
>
> 4. For each ❌, provide a minimal code patch or Grafana query that would
>    fix it. Do **not** modify files — this command is advisory.
>
> 5. End with a single line verdict: `READY` or `NEEDS WORK`.
