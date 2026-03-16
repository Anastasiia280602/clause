# Clause

Чат-ассистент для юристов в РФ в виде Word Add-in.

## Майндсет

- **Ресёрч перед реализацией** — не выдумывай, ищи существующие решения и лучшие практики
- **Делегируй на сабагентов** — параллель задач через subagents, основной контекст не засоряй деталями реализации
- **Спеки перед кодом** — прочитай спеку в `specs/` перед реализацией фичи. Если спеки нет — напиши её и согласуй
- **Переиспользуй** — open source, существующие SDK, MCP серверы, skills
- **Backend-first** — тестируй через API и CLI, а не через UI add-in
- **Спрашивай, если не уверен** — лучше задать вопрос, чем сделать неправильно. Особенно по бизнес-логике и юридической специфике

## Структура проекта

Подробно: `specs/000-project-constitution.md`

```
frontend/       — веб-приложение (React + TypeScript + Vite)
backend/        — API + AI agent (Fastify, TypeScript)
addin/          — Word Add-in модуль (Office.js интеграция)
landing/        — лендинг (Astro)
packages/shared — общие типы
specs/          — спецификации фич
golden/         — тестовые документы
infra/          — Docker Compose
e2e/            — E2E тесты (Playwright)
```

## Запуск

```bash
make install        # установить зависимости
make db-up          # поднять PostgreSQL + Redis
make db-migrate     # сгенерировать и применить миграции
make dev            # запустить backend (поднимет БД если не запущена)
```

## База данных

PostgreSQL через Docker Compose (`infra/docker-compose.yml`). ORM — Drizzle. Схема в `backend/src/db/schema.ts`.

```bash
make db-up          # поднять PostgreSQL + Redis
make db-migrate     # сгенерировать и применить миграции
make db-studio      # веб-интерфейс Drizzle Studio
make db-down        # остановить
```

## Тестирование

```bash
make test           # все тесты (Vitest)
make test-golden    # прогнать golden dataset через API
```

Golden dataset в `golden/` — .docx файлы + `dataset.json` с вопросами и ожидаемыми ответами.

## Код

- TypeScript, ESM, strict mode
- Biome (не ESLint, не Prettier)
- camelCase переменные, PascalCase типы, kebab-case файлы
- Именованные экспорты (не default)
- Текст для пользователя — на русском

## Спеки

Шаблон: `specs/TEMPLATE.md`. Перед реализацией фичи:
1. Прочитай спеку
2. Если что-то неясно — задай вопрос пользователю
3. После реализации обнови статус спеки

## Переменные окружения

`.env.example` → скопировать в `.env` и заполнить ключи.
