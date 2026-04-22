#!/usr/bin/env bash
# Triggered by the `prisma-schema-reminder` hook after edits to schema.prisma.
# Non-blocking. Prints next-step commands so the diff never gets out of sync.
set -euo pipefail

cat <<'EOF'
[hook] prisma/schema.prisma changed.

Next steps:
  1. docker compose exec backend npx prisma migrate dev --name <describe_change>
  2. Commit the new directory under apps/backend/prisma/migrations/.
  3. If types are cached by your editor, restart the TS server.

If you skipped this by accident, run `/check-obs` on affected endpoints —
a schema change often invalidates log/metric labels.
EOF
