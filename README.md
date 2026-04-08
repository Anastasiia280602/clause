# Clause

AI-ассистент для юристов в РФ. Анализирует договоры, проверяет реквизиты, отвечает на правовые вопросы — прямо в Microsoft Word.

**Продакшн:** https://getclause.ru

## Установка Word Add-in

> **Требования:** Microsoft 365 Word (подписка). Standalone Word без подписки не поддерживает web add-ins.

### Mac

1. Открыть Finder, нажать **Cmd+Shift+G**
2. Вставить путь: `~/Library/Containers/com.microsoft.Word/Data/Documents/wef`
3. Если папки `wef` нет — создать её
4. Скопировать файл `frontend/manifest.prod.xml` в эту папку
5. Перезапустить Word
6. Открыть документ → на верхней панели появится кнопка **Clause**

### Windows

1. Нажать **Win+R**, ввести: `%LOCALAPPDATA%\Microsoft\Office\16.0\Wef\`
2. Если папки `Wef` нет — создать её
3. Скопировать файл `frontend/manifest.prod.xml` в эту папку
4. Перезапустить Word
5. Открыть документ → **Главная** → **Надстройки** → **Clause**

### Word Online (в браузере)

1. Открыть [word.new](https://word.new)
2. **Home** → **Add-ins** → **Upload My Add-in**
3. Выбрать файл `frontend/manifest.prod.xml`

### Без Word

Веб-версия доступна по адресу https://app.getclause.ru — полностью функциональна, работает в любом браузере.

## Что умеет

- Анализ договоров — загрузите документ в Word, задайте вопрос, получите юридически обоснованный ответ с ссылками на конкретные пункты
- Проверка реквизитов — валидация ИНН, ОГРН, расчётных счетов + верификация через ЕГРЮЛ (DaData API)
- Голосовой ввод — надиктуйте вопрос, OpenAI Whisper транскрибирует и сразу отправит
- RAG по законодательству — Flowise + FAISS + OpenAI Embeddings для ответов на основе ГК РФ
- Мультиплатформенность — работает как Word Add-in и как веб-приложение

## Демо-доступы

| Сервис | URL | Логин | Пароль |
|--------|-----|-------|--------|
| Веб-приложение | https://app.getclause.ru | review-test@getclause.ru | Test1234! |
| Admin-панель | https://admin.getclause.ru | admin@getclause.ru | Clause2026! |
| Flowise RAG | https://flowise.getclause.ru | admin@getclause.ru | Clause2026! |
| Лендинг | https://getclause.ru | — | — |

## Архитектура

```
┌─────────────────────────────────────────────────────┐
│                    Клиенты                           │
│  Word Add-in (Office.js)  │  Веб-приложение (SPA)   │
└──────────────┬────────────┴────────────┬─────────────┘
               │         HTTPS           │
┌──────────────▼─────────────────────────▼─────────────┐
│                 Nginx (reverse proxy)                 │
│  getclause.ru │ app.getclause.ru │ admin/flowise     │
└───────┬───────┴────────┬─────────┴───────┬───────────┘
        │                │                 │
   Landing (Astro)   Backend (Fastify)   Flowise
                         │
              ┌──────────┼──────────┐
              │          │          │
         PostgreSQL    Redis    OpenAI API
              │                    │
         Drizzle ORM         GPT-5.4-mini
                             Whisper
                             Embeddings
```

## Стек технологий

| Слой | Технологии |
|------|-----------|
| Frontend | React 19, TypeScript, Vite, Office.js |
| Backend | Fastify, TypeScript, ESM |
| AI/LLM | OpenAI GPT-5.4 (чат), Whisper (голос), text-embedding-ada-002 (RAG) |
| База данных | PostgreSQL 16, Drizzle ORM |
| Кэш | Redis 7 |
| Аутентификация | Better Auth (OAuth Google/Яндекс, email+пароль, OTP) |
| RAG | Flowise + FAISS + OpenAI Embeddings |
| Email | Resend API |
| Реквизиты | DaData API (ЕГРЮЛ, банки) |
| Инфраструктура | Docker Compose, Nginx, Let's Encrypt |
| Деплой | VPS (Ubuntu), rsync + docker compose |
| Линтер | Biome |
| Тесты | Vitest, Playwright (E2E) |

## Структура проекта

```
frontend/          — веб-приложение (React + TypeScript + Vite)
                     SPA для браузера и Word Add-in (один билд)
backend/           — API-сервер + AI-агент
  src/
    agent/         — OpenAI агент с tool calling
      tools/       — инструменты (проверка реквизитов, DaData)
      prompts/     — системные промпты
    api/           — HTTP-эндпоинты
      chat.ts      — чат с AI (streaming SSE)
      voice.ts     — голосовой ввод (Whisper)
      admin.ts     — аналитика (8 эндпоинтов)
      addin-auth.ts — OAuth для Word Add-in (polling)
    auth.ts        — Better Auth конфигурация
    db/            — Drizzle схема и миграции
    services/      — DaData клиент
admin/             — админ-панель (single HTML + Chart.js)
landing/           — лендинг (Astro)
packages/shared/   — общие TypeScript типы
infra/             — Docker Compose, Nginx, Dockerfiles
```

## Ключевые фичи (подробно)

### AI-агент с Tool Calling

Агент на базе OpenAI GPT-5.4 с поддержкой инструментов:
- `check_requisites` — валидация реквизитов (ИНН, ОГРН, р/с, БИК) + проверка по ЕГРЮЛ через DaData
- Контекст-менеджер — автоматическая суммаризация длинных диалогов для укладки в контекстное окно
- Стриминг — ответы передаются через SSE по мере генерации

### Аутентификация

- Email + пароль с OTP-верификацией (Resend)
- OAuth: Google, Яндекс ID (Generic OAuth)
- Word Add-in: специальный polling-flow — OAuth в системном браузере, bearer token возвращается в add-in
- Серверные сессии в PostgreSQL (14 дней, auto-extend)

### Word Add-in

- Определение контекста через `?office=1` параметр в манифесте
- Извлечение текста документа через Office.js API
- Bearer token аутентификация (cookies не работают в Office webview)
- Адаптивный UI: отдельный хедер, отступы от системной кнопки "i"

### RAG (Retrieval-Augmented Generation)

- Flowise — визуальный конструктор RAG-пайплайнов
- Цепочка: Text File → Recursive Splitter → OpenAI Embeddings → FAISS → QA Chain
- Загружен ГК РФ (ключевые статьи по договорам)
- ChatOpenAI gpt-4o-mini как LLM

### Голосовой ввод

- Кнопка микрофона в Composer
- MediaRecorder API → audio/webm → POST /api/voice/transcribe
- OpenAI Whisper API (whisper-1, language: ru)
- После транскрибации сообщение отправляется автоматически

### Админ-панель

Полноценная продуктовая аналитика на https://admin.getclause.ru:
- **KPI-карточки** с дельтой vs предыдущий период: users, WAU, MAU, chats, messages
- **График роста** регистраций по провайдерам (email/Google/Яндекс)
- **Engagement** — DAU + сообщения за 30 дней
- **Воронка** из 7 шагов: регистрация → верификация → логин → чат → сообщение → ответ AI → 5+ сообщений
- **Retention** D1/D7/D30 с цветовой индикацией
- **Feature adoption** — % загрузок документов, использование инструментов, распределение OAuth
- **Активность** по часам и дням недели
- **Топ-20 пользователей** + количество неактивных

## Запуск локально

```bash
# 1. Зависимости
pnpm install

# 2. Переменные окружения
cp .env.example .env
# Заполнить: OPENAI_API_KEY, DADATA_API_KEY, RESEND_API_KEY,
#            BETTER_AUTH_SECRET, GOOGLE_CLIENT_ID/SECRET, YANDEX_CLIENT_ID/SECRET

# 3. База данных
docker compose -f infra/docker-compose.yml up -d   # PostgreSQL + Redis
pnpm --filter backend db:migrate                     # Миграции

# 4. Запуск
pnpm --filter backend dev      # Backend на :3001
pnpm --filter frontend dev     # Frontend на :5173
```

## Деплой на продакшн

```bash
bash deploy.sh
# rsync → docker compose build → docker compose up
# SSL-сертификаты через certbot (Let's Encrypt)
```

## API

### Чат
- `POST /api/sessions` — создать сессию чата
- `GET /api/sessions` — список сессий
- `POST /api/sessions/:id/messages` — отправить сообщение (SSE streaming)
- `GET /api/sessions/:id/messages` — история сообщений

### Голос
- `POST /api/voice/transcribe` — транскрибация аудио (multipart, Whisper)

### Аутентификация
- `POST /api/auth/sign-up/email` — регистрация
- `POST /api/auth/sign-in/email` — вход
- `POST /api/auth/sign-in/social` — OAuth
- `POST /api/auth/email-otp/verify-email` — верификация OTP
- `GET /api/auth/get-session` — текущая сессия

### Add-in OAuth
- `POST /api/addin-auth/init` — начать OAuth для add-in
- `GET /api/addin-auth/start` — промежуточная страница редиректа
- `GET /api/addin-auth/callback` — callback после OAuth
- `GET /api/addin-auth/poll` — polling статуса авторизации

### Админка
- `GET /api/admin/overview` — KPI с дельтами
- `GET /api/admin/growth` — регистрации по провайдерам
- `GET /api/admin/funnel` — 7-шаговая воронка
- `GET /api/admin/retention` — D1/D7/D30
- `GET /api/admin/engagement` — DAU и сообщения за 30 дней
- `GET /api/admin/features` — feature adoption
- `GET /api/admin/users` — топ пользователей
- `GET /api/admin/content` — контент-аналитика

## Автор

Анастасия Иванова
