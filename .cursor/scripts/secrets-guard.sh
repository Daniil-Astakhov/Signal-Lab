#!/usr/bin/env bash
# Pre-commit guard: refuse to commit files with obvious secrets.
# Returns non-zero to block the commit if anything matches.
set -euo pipefail

staged=$(git diff --cached --name-only --diff-filter=ACM || true)
if [[ -z "${staged}" ]]; then
  exit 0
fi

bad=0
while IFS= read -r file; do
  [[ -f "${file}" ]] || continue
  case "${file}" in
    *.env|*.env.*|.env)
      echo "[secrets-guard] refusing to commit ${file} (env files must not be tracked)"
      bad=1
      continue
      ;;
  esac

  # AWS access key id
  if LC_ALL=C grep -Enq 'AKIA[0-9A-Z]{16}' "${file}"; then
    echo "[secrets-guard] AWS access key id pattern in ${file}"
    bad=1
  fi
  # Sentry DSN
  if LC_ALL=C grep -Enq 'https://[0-9a-f]{32}@[a-z0-9.-]+/[0-9]+' "${file}"; then
    echo "[secrets-guard] Sentry DSN pattern in ${file}"
    bad=1
  fi
  # Postgres URL with real-looking password (skip placeholders like "signal", "password")
  if LC_ALL=C grep -Enq 'postgres(ql)?://[^:@[:space:]]+:[A-Za-z0-9!@#\$%^&*()_+=-]{12,}@' "${file}"; then
    echo "[secrets-guard] Postgres URL with password-like secret in ${file}"
    bad=1
  fi
  # Generic high-entropy "apiKey = ..." or "secret = ..."
  if LC_ALL=C grep -Enq '(api[_-]?key|secret)[[:space:]]*[:=][[:space:]]*["'\''][A-Za-z0-9/+_-]{24,}["'\'']' "${file}"; then
    echo "[secrets-guard] suspicious api key / secret literal in ${file}"
    bad=1
  fi
done <<< "${staged}"

if [[ ${bad} -ne 0 ]]; then
  echo "[secrets-guard] commit blocked. Move secrets to env vars and add placeholders to .env.example."
  exit 1
fi
