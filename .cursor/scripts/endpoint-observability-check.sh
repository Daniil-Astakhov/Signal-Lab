#!/usr/bin/env bash
# Triggered after edits to backend controller/service files.
# Quick heuristic check: does the changed file reference metrics + pino + Sentry?
set -euo pipefail

CHANGED=${CURSOR_CHANGED_FILE:-}
if [[ -z "${CHANGED}" || ! -f "${CHANGED}" ]]; then
  exit 0
fi

problems=()

if ! grep -q "MetricsService\|registry\|observeScenario\|\.inc(" "${CHANGED}"; then
  problems+=("metrics — no MetricsService usage detected")
fi

if ! grep -q "from \"nestjs-pino\"\|this.logger" "${CHANGED}"; then
  problems+=("logs — no pino Logger usage detected")
fi

if grep -q "throw new " "${CHANGED}" && ! grep -q "Sentry\." "${CHANGED}"; then
  problems+=("sentry — file throws exceptions but does not reference @sentry/node (global filter may still handle 5xx; verify manually)")
fi

if [[ ${#problems[@]} -eq 0 ]]; then
  echo "[hook] observability heuristics passed for ${CHANGED}"
  exit 0
fi

echo "[hook] observability reminder for ${CHANGED}:"
for p in "${problems[@]}"; do
  echo "  - ${p}"
done
echo "Run /check-obs to get a proper review."
