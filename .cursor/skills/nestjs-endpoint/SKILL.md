---
name: nestjs-endpoint
description: Scaffold a new NestJS module (controller + service + DTO + Prisma access) following Signal Lab conventions, including Swagger annotations and the observability hooks.
---

# nestjs-endpoint

## When to Use

Use when you need to add a new HTTP-exposed feature to the backend:

- A new `POST /api/<resource>` that writes to the DB.
- A new `GET /api/<resource>` that reads a list or one entity.
- A new action verb on an existing resource (`/api/orders/:id/cancel`).

Do **not** use for internal utility services that are not exposed via HTTP
— they don't need controllers, DTOs or Swagger.

## Output shape

A standard feature folder under `apps/backend/src/<feature>/`:

```
<feature>/
├── <feature>.module.ts
├── <feature>.controller.ts
├── <feature>.service.ts
└── dto/
    └── <verb>.dto.ts
```

## Steps

1. **Create the folder** and four files above. Feature name is the plural
   noun (`orders`, `invoices`), file names follow it.
2. **Module**:
   - Imports nothing extra unless truly needed (Prisma and pino are global).
   - Declares the controller and service only.
   - Register it in `app.module.ts` alphabetically.
3. **DTO**:
   - One DTO per request body. No shared "God" DTOs.
   - Use `class-validator` decorators: `@IsString()`, `@IsIn([...])`,
     `@IsOptional()`, `@MaxLength()`. Use `@ApiProperty` / `@ApiPropertyOptional`
     for Swagger.
   - Narrow types with `as const` arrays when you have an enum-like set.
4. **Controller**:
   - Thin — just routing, parsing and calling the service.
   - Use `@ApiTags("<resource>")` and `@ApiOperation` for every method.
   - Return the DB row (or a DTO) — never wrap in `{ data, ok: true }`.
   - Use `@HttpCode(HttpStatus.X)` where the default (201 for POST) is wrong.
5. **Service**:
   - Inject `PrismaService`, `MetricsService`, `Logger`.
   - Follow the **add-observability** skill for metrics, logs and Sentry.
   - Use `async/await`; never `.then(...).catch(...)` chains.
6. **Swagger**:
   - Confirm the route appears at `http://localhost:3001/api/docs`.

## Acceptance checklist

- [ ] Folder layout matches convention.
- [ ] Module registered in `AppModule`.
- [ ] DTO validated, described in Swagger.
- [ ] Controller has `@ApiTags` and `@ApiOperation`.
- [ ] Service uses Prisma + adds metrics + logs + Sentry (see add-observability).
- [ ] `docker compose exec backend npm run build` succeeds.

## Anti-patterns

- Putting business logic in the controller.
- Mixing two resources in one module ("because they're related").
- Returning the raw Prisma error to the client (`catch (e) { return e }`).
- Forgetting the `/api` prefix — it's applied globally, do not add it
  manually in `@Controller`.
