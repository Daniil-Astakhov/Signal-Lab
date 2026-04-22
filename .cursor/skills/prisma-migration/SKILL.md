---
name: prisma-migration
description: Change the Prisma schema safely — add or modify a model, generate the migration, regenerate the client, and keep seed/tests in sync.
---

# prisma-migration

## When to Use

- Adding a new model.
- Adding, renaming or dropping a field.
- Changing an index or relation.
- Changing a Prisma `enum` (or the equivalent string union in TS code).

Do not use for pure TS-side refactors that don't touch `schema.prisma`.

## Steps

1. **Edit `apps/backend/prisma/schema.prisma`**. Keep:
   - `id` as a `cuid()` string unless there's a strong reason for UUID.
   - `createdAt DateTime @default(now())` on every record.
   - `updatedAt DateTime @updatedAt` on any mutable record.
   - Indexes (`@@index`) for any column you'll query by.

2. **Generate a migration**:

   ```bash
   docker compose exec backend npx prisma migrate dev --name <describe_change>
   ```

   Examples of good names:
   `add_orders_model`, `drop_unused_field`, `index_scenario_type`.

3. **Commit the generated folder** under `prisma/migrations/`. Never hand-edit
   an applied migration — add a new one instead.

4. **Regenerate the client** (happens automatically in the container, but if
   you run locally): `npx prisma generate`.

5. **Update dependent code**:
   - DTOs (`class-validator` constraints often mirror DB constraints).
   - Services that read the changed field.
   - Seed (`prisma/seed.ts`) — at least make it compile.
   - Any affected Swagger examples.

6. **Sanity-check**:
   - `docker compose exec postgres psql -U signal -d signal_lab -c "\d+ <table>"`.
   - `docker compose exec backend npm run build`.
   - Hit the affected endpoint once to confirm nothing exploded.

## Breaking changes

Dropping or renaming a column needs **two migrations**:

1. Add the new column, backfill, dual-write in code.
2. Drop the old column once code no longer reads it.

Never rely on Prisma's rename detection for production data.

## Acceptance checklist

- [ ] Migration file exists and is committed.
- [ ] Build passes; types match the new schema.
- [ ] Seed still runs (`npm run seed`).
- [ ] Any endpoint that reads the changed field is updated.
- [ ] Relevant metric labels still have bounded cardinality.
