# Clause

AI чат-ассистент для юристов в РФ. Word Add-in для проверки документов, ответов на вопросы и внесения правок.

## Быстрый старт

```bash
pnpm install
cp .env.example .env  # заполнить ключи
docker compose -f infra/docker-compose.yml up -d  # PostgreSQL + Redis
pnpm --filter backend dev
```

## Структура

```
addin/           — Word Add-in (React + TypeScript + Vite)
backend/         — API + AI агент (Fastify, TypeScript)
landing/         — лендинг (Astro)
packages/shared/ — общие типы
specs/           — спецификации фич
golden/          — тестовые документы
infra/           — Docker Compose
```

## Стек

TypeScript, Fastify, OpenAI GPT-5.4, mammoth, BullMQ, PostgreSQL, Redis, YooKassa, DaData, Biome, Vitest
