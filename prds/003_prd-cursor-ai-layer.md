# PRD 003 — Signal Lab: Cursor AI Layer

## Цель

Превратить репозиторий в среду, где новый чат Cursor может продолжать
разработку без ручного онбординга. Для этого нужно создать набор `rules`,
`skills`, `commands`, `hooks` и подключить marketplace skills.

## Требования

### R1. Rules (`.cursor/rules/`)

Минимум покрыть:

- Stack constraints.
- Observability conventions.
- Prisma patterns.
- Frontend patterns.
- Error handling.

Каждое правило — 1 файл с чёткой зоной ответственности.

### R2. Custom Skills (`.cursor/skills/`)

Минимум **3 custom skills**. Обязательно:

1. **Observability skill** — как добавлять метрики, логи и Sentry интеграцию.
2. Ещё 2 на выбор:
   - scaffold NestJS endpoint,
   - shadcn-form с валидацией,
   - review observability-ready состояния,
   - Prisma schema changes.

У каждого skill:

- `SKILL.md` с frontmatter (`name`, `description`);
- секция "When to Use";
- конкретные инструкции;
- размер до 500 строк.

### R3. Commands (`.cursor/commands/`)

Минимум **3 команды**:

- `/add-endpoint`
- `/check-obs`
- `/run-prd`
- `/health-check`

### R4. Hooks

Минимум **2 hook** с реальной пользой:

- after schema change,
- after new endpoint,
- before commit secrets check,
- after API change reminder.

### R5. Marketplace Skills

Минимум **6 подключённых** marketplace skills, релевантных стеку:

- next best practices
- shadcn-ui
- tailwind design system
- nestjs best practices
- prisma orm
- docker expert
- postgresql table design

### R6. Документация AI-слоя

Отдельный файл или секция в README:

- список всех rules;
- список skills и когда использовать;
- список commands;
- список hooks и какую проблему решают;
- список marketplace skills и зачем каждый.

## Как оцениваем

1. Агент "знает" стек без ручного объяснения.
2. Команды работают: `/add-endpoint`, `/check-obs`.
3. Skills вызываются по назначению.
4. Hooks срабатывают в правильный момент.
5. Правила предотвращают типовые ошибки.

## Критерии приёмки

- [ ] Минимум 5 rules файлов с чётким scope.
- [ ] Минимум 3 custom skills с frontmatter и "When to Use".
- [ ] Минимум 3 commands.
- [ ] Минимум 2 hooks.
- [ ] Минимум 6 marketplace skills с обоснованием.
- [ ] Новый чат Cursor может продолжить работу по PRD без ручного контекста.
