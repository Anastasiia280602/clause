# Конституция проекта

> Статус: `active`

## Продукт

Чат-ассистент в виде Word Add-in для юристов в РФ. Работает с сохранением контекста чата:
- Отвечает на вопросы по документу
- Проверяет / вычитывает файл
- Вносит правки в документ
- Расширяемый список задач через систему роутинга

## Стек технологий

| Компонент | Выбор |
|---|---|
| Язык | TypeScript (единый) |
| Word Add-in | Office Add-ins, React + Vite |
| Backend | Fastify + Drizzle ORM |
| AI | OpenAI GPT-5.4 |
| Doc parsing | mammoth (чтение), docx-templates (запись) |
| Очередь | BullMQ + Redis |
| БД | PostgreSQL |
| Платежи | YooKassa |
| Лендинг | Astro + Tailwind |
| Хостинг | Selectel |
| Инфра | Docker Compose |
| Линтинг | Biome |
| Тесты | Vitest + Playwright |
| Монорепо | Turborepo + pnpm |

## Архитектура

```
User (Word Add-in) → Chat API → Agent Router → Tools
                                    ↓
                        ┌───────────┼───────────┐
                        ↓           ↓           ↓
                   answer_question  review_doc  edit_doc
                        ↓           ↓           ↓
                   GPT-5.4      GPT-5.4      GPT-5.4 + docx
                                    ↓
                        ┌───────────┼───────────────┐
                        ↓           ↓               ↓
                   check_inn    check_terms    check_dates
                   (DaData API) (fuzzy match)  (regex)
```

Один агент-роутер принимает сообщение пользователя, решает какие tools вызвать, возвращает результат. Контекст чата хранится в сессии.

## Структура проекта

```
clause/
├── addin/                     # Office Word Add-in (React + TypeScript + Vite)
├── backend/                   # API + AI agent (TypeScript, Node.js)
│   └── src/
│       ├── api/               # REST API (Fastify)
│       ├── agent/             # AI chat agent с роутингом
│       │   ├── router.ts      # главный агент-роутер
│       │   ├── tools/         # инструменты
│       │   └── prompts/       # системные промпты
│       ├── services/          # бизнес-логика (YooKassa, ЕГРЮЛ API)
│       ├── jobs/              # BullMQ workers
│       └── db/                # Drizzle ORM + миграции
├── landing/                   # Astro лендинг
├── packages/shared/           # общие типы, утилиты
├── specs/                     # спецификации фич
├── golden/                    # golden dataset
└── infra/                     # Docker Compose, nginx
```

## MVP фичи (приоритет)

### Tier 1 — Must have
1. Чат с документом — вопросы по содержанию файла
2. Проверка ИНН/ОГРН — валидация + ЕГРЮЛ
3. Консистентность наименований сторон
4. Сумма цифрами vs прописью
5. Консистентность дат

### Tier 2 — Should have
1. Вычитка с AI — грамматика, стиль
2. Верификация реквизитов через ЕГРЮЛ
3. Определение отсутствующих существенных условий

### Tier 3 — Nice to have
1. Проверка ссылок на НПА
2. Выявление нечётких формулировок
3. Редактирование документа через чат

## Тестирование

- Backend-first: тестируем через API и CLI, не через Add-in UI
- Golden dataset в `golden/` — .docx файлы + JSON с вопросами и ожидаемыми результатами
- Unit-тесты для отдельных tools (Vitest)
- Интеграционные тесты для API (Supertest)
