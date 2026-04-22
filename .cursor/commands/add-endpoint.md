---
name: add-endpoint
description: Scaffold a new NestJS endpoint with DTO, Prisma access and full observability wiring.
---

# /add-endpoint

Scaffold a new backend endpoint following Signal Lab conventions.

Prompt:

> Add a new NestJS endpoint in `apps/backend/src/<feature>/` according to the
> `nestjs-endpoint` skill. Use the `add-observability` skill to wire metrics,
> structured logs and Sentry. Expose it under `/api/<feature>/<verb>` and
> register the module in `AppModule`.
>
> Questions for the user before writing any code:
> 1. What is the feature name (plural noun)?
> 2. What is the HTTP verb and route suffix?
> 3. Does the endpoint read from or write to PostgreSQL?
> 4. What is the request DTO shape?
> 5. Any special error responses beyond 400/500?
>
> Then implement in this order:
> - `dto/<verb>.dto.ts` with zod-mirrored `class-validator` constraints.
> - `<feature>.service.ts` with Prisma access + metrics + logs + Sentry.
> - `<feature>.controller.ts` with `@ApiTags`, `@ApiOperation`, `HttpCode`.
> - `<feature>.module.ts` and register it in `AppModule`.
> - Update `.env.example` if any new env var is introduced.
>
> After writing the code, run:
> - `docker compose exec backend npm run build`
> - `curl -X POST ...` to verify the happy path.
> - `curl localhost:3001/metrics | grep <new metric>` to verify Prometheus.
>
> Finish with a one-paragraph summary of how to demo it.
