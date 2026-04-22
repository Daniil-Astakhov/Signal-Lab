# PRD 004 — Signal Lab: Small-Model PRD Orchestrator

## Цель

Создать orchestrator skill, который принимает PRD и проводит его через
pipeline: анализ → план → декомпозиция → реализация → review.

## Что должно получиться

```text
.cursor/skills/
  signal-lab-orchestrator/
    SKILL.md
    COORDINATION.md
    EXAMPLE.md
```

## Обязательные фазы

| # | Фаза | Что делает | Модель |
|---|------|-----------|--------|
| 1 | PRD Analysis | Разбирает PRD на требования, features, constraints | fast |
| 2 | Codebase Scan | Понимает текущую структуру проекта | fast |
| 3 | Planning | Высокоуровневый план реализации | default |
| 4 | Decomposition | Разбивка на атомарные задачи с dependencies | default |
| 5 | Implementation | Выполнение задач по группам зависимостей | fast / default |
| 6 | Review | Проверка качества по критериям | fast |
| 7 | Report | Итоговый отчёт с результатами | fast |

## Функциональные требования

### F1. PRD Input

- Orchestrator принимает PRD как текст или путь к файлу.
- Orchestrator создаёт рабочую директорию `.execution/`.
- Orchestrator создаёт `context.json` с начальным состоянием.

### F2. Context File

Пример:

```json
{
  "executionId": "2026-04-08-14-30",
  "prdPath": "prds/002_prd-observability-demo.md",
  "status": "in_progress",
  "currentPhase": "implementation",
  "signal": 42
}
```

### F3. Model Selection

**fast model**:

- поле в Prisma schema,
- DTO с валидацией,
- простой endpoint,
- метрика или лог,
- UI компонент по шаблону.

**default model**:

- архитектурное планирование,
- сложная интеграция,
- review и trade-offs.

### F4. Task Decomposition

Каждая задача:

- выполняется за 5-10 минут,
- описана 1-3 предложениями,
- привязана к конкретному skill,
- имеет `complexity` и рекомендуемую модель.

### F5. Subagent Delegation

Orchestrator **не делает работу сам**:

1. Читает `context.json`.
2. Формирует prompt для subagent.
3. Запускает subagent.
4. Получает результат.
5. Обновляет `context.json`.

### F6. Review Loop

Для каждого домена:

1. reviewer subagent (readonly),
2. если не прошёл — implementer с feedback,
3. до 3 попыток,
4. затем `failed`, но остальные задачи не блокируются.

### F7. Retry / Resume

- Повторный запуск читает `context.json` и продолжает с `currentPhase`.
- Completed фазы не перевыполняются.
- Failed задачи помечаются, но не блокируют остальные.

### F8. Final Report

Итоговый отчёт вида:

```text
Signal Lab PRD Execution — Complete

Tasks: 12 completed, 1 failed, 2 retries
Duration: ~25 min
Model usage: 10 fast, 3 default
```

## Критерии приёмки

- [ ] Orchestrator skill существует и запускается из чата.
- [ ] Создаётся `context.json` с понятной структурой.
- [ ] Задачи разбиты на atomic уровень.
- [ ] Есть явное разделение fast / default model.
- [ ] Orchestrator использует другие custom и marketplace skills.
- [ ] Повторный запуск продолжает с места остановки.
- [ ] Финальный отчёт читаем и полезен.
