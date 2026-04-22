---
name: health-check
description: Verify the whole Signal Lab stack is healthy — containers, HTTP endpoints and observability sinks.
---

# /health-check

Verify the stack end-to-end.

Prompt:

> Execute the following sequence and report the result of each step in a
> markdown table (`Step | Result | Evidence`).
>
> 1. `docker compose ps --format json` — every service is `running`
>    and healthy. Flag anything in `restarting`, `exited` or `unhealthy`.
> 2. `curl -sf http://localhost:3001/api/health` returns `status: ok`.
> 3. `curl -sf http://localhost:3001/metrics | grep -c scenario_runs_total`
>    returns ≥ 1 (metric registered, even if counter is 0).
> 4. `curl -sf http://localhost:3002/api/health` (Grafana) returns 200.
> 5. `curl -sf http://localhost:3100/ready` (Loki) returns 200 after a
>    cold start (may need 15s).
> 6. `curl -sf -X POST http://localhost:3001/api/scenarios/run \
>          -H 'content-type: application/json' \
>          -d '{"type":"success","name":"health-check"}'` returns 200
>    with a JSON body containing `"status":"completed"`.
>
> If any step fails, do not attempt to fix anything automatically —
> print the suggested fix and stop.
