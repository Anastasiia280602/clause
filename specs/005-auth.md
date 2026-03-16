# Авторизация и управление сессиями (v2)

> Статус: `draft`

## Контекст

Полная переработка системы авторизации. Текущая кастомная реализация (~800 LOC) заменяется на Better Auth — зрелую библиотеку с встроенной поддержкой OAuth, email verification, password reset, серверных сессий и Drizzle-адаптера.

**Почему переписываем:**
- Токены в localStorage (уязвимо к XSS)
- Нет проверки emailVerified в middleware
- Нет сброса/смены пароля, удаления аккаунта
- Кастомный код с багами (cleanup по createdAt, O(N) bcrypt scan)
- ~800 LOC boilerplate, который Better Auth даёт из коробки

## Архитектура

```
app.getclause.ru           — React SPA (web + add-in, один билд)
app.getclause.ru/api/*     — Fastify backend (auth + chat API)
app.getclause.ru/api/auth/* — Better Auth (catch-all)
getclause.ru               — Astro лендинг (кнопка "Вход" → app.getclause.ru)
```

**Same-origin:** add-in и API на одном домене → httpOnly cookies работают как first-party.

## Стек

| Компонент | Решение |
|-----------|---------|
| Auth-библиотека | Better Auth |
| Адаптер БД | Better Auth Drizzle adapter (PostgreSQL) |
| Хеширование паролей | Argon2id (кастомный hasher) |
| Сессии | Серверные в PostgreSQL, 14 дней, auto-extend каждые 24ч |
| Токен транспорт (web) | httpOnly Secure cookie (same-origin) |
| Токен транспорт (add-in) | Bearer token (Better Auth Bearer plugin) |
| OAuth провайдеры | Google (встроенный) + Яндекс ID (Generic OAuth plugin) |
| Email | Resend API |
| React клиент | `better-auth/react` (useSession, signIn, signOut) |

## Требования

### Регистрация и вход
- [ ] Email/password регистрация с именем
- [ ] Email verification обязательна (OTP-код в письме, ввод прямо в add-in/web — без переключения контекста)
- [ ] Блокировка доступа до верификации email (`requireEmailVerification: true`)
- [ ] OAuth: Яндекс ID + Google (auto-register при первом входе)
- [ ] OAuth через Яндекс/Google → email автоматически verified
- [ ] Связывание аккаунтов: OAuth-вход с тем же email → привязка к существующему аккаунту

### Сессии
- [ ] Серверные сессии в PostgreSQL (не JWT)
- [ ] Время жизни: 14 дней
- [ ] Auto-extend: при активности сессия продлевается (updateAge: 24ч)
- [ ] Множественные сессии (несколько устройств)
- [ ] Logout: инвалидация текущей сессии

### Сброс и смена пароля
- [ ] "Забыли пароль?" → email со ссылкой → форма нового пароля
- [ ] Токен сброса: 1 час
- [ ] Смена пароля в настройках аккаунта (для email-пользователей)

### Управление аккаунтом
- [ ] Просмотр профиля (имя, email, аватар, провайдер)
- [ ] Удаление аккаунта (152-ФЗ) → каскадное удаление всех данных

### OAuth flow в Word Add-in
- [ ] Пользователь нажимает "Войти через Яндекс/Google" в add-in
- [ ] Открывается системный браузер (сохранённые сессии Яндекса/Гугла доступны)
- [ ] Пользователь проходит OAuth в браузере
- [ ] Callback создаёт сессию Better Auth + генерирует одноразовый код
- [ ] Страница "Авторизация успешна" с кнопкой "Вернуться в Word"
- [ ] Add-in polling получает код → обменивает на Bearer token
- [ ] Bearer token сохраняется в localStorage add-in, используется для API-запросов

**Почему не Office Dialog API:** Dialog API открывает popup внутри Office webview — там нет сохранённых сессий Яндекса/Гугла, пользователю придётся вводить логин/пароль заново.

**Почему Bearer, а не cookie в add-in:** Office webview и системный браузер — разные приложения, cookies не шарятся.

### OAuth flow в браузере
- [ ] Стандартный OAuth redirect (Better Auth built-in)
- [ ] Redirect → callback → cookie установлена → redirect на app

### Email flow в add-in
- [ ] Форма email/password прямо в add-in
- [ ] signIn/signUp через Better Auth React client
- [ ] Bearer plugin возвращает token в response header `set-auth-token`
- [ ] Token сохраняется в localStorage

### Email flow в браузере
- [ ] Форма email/password на app.getclause.ru
- [ ] Стандартный cookie-based flow Better Auth

### Безопасность
- [ ] httpOnly Secure cookies (web)
- [ ] CSRF: встроенная защита Better Auth (Origin header check)
- [ ] CORS: app.getclause.ru + getclause.ru + localhost (dev)
- [ ] Rate limiting: login (5/мин), register (3/мин)
- [ ] CSP headers
- [ ] Argon2id для паролей
- [ ] Галочка согласия на рассылку (default: false)

### Миграция
- [ ] База пустая — можно сносить старые таблицы
- [ ] Сгенерировать новую схему через Better Auth CLI
- [ ] Удалить старый кастомный auth-код (~800 LOC)
- [ ] Удалить таблицы: refreshTokens, authSessions, verificationCodes
- [ ] Обновить users → схема Better Auth (users, sessions, accounts, verifications)

## Граничные случаи

- [ ] Истёкшая сессия → redirect на логин (web) / показать AuthScreen (add-in)
- [ ] OAuth с email, который уже зарегистрирован через email/password → привязать аккаунт
- [ ] Пользователь закрыл браузер во время OAuth → polling timeout → показать ошибку
- [ ] Одновременный логин на нескольких устройствах → каждое имеет свою сессию
- [ ] Удаление аккаунта → каскадное удаление сессий, чатов, документов
- [ ] Кнопка "Вернуться в Word" → ms-word protocol или window.close()

## Открытые вопросы

Нет.

## Критерии приёмки

- [ ] Email registration + verification работает (web + add-in)
- [ ] OAuth через Яндекс и Google работает (web redirect + add-in polling)
- [ ] Сброс пароля работает
- [ ] Все API-роуты защищены auth middleware
- [ ] Сессии: 14 дней, auto-extend, серверные в PostgreSQL
- [ ] Удаление аккаунта работает
- [ ] CORS, rate limiting, CSP настроены
- [ ] Старый auth-код полностью удалён
- [ ] Работает на app.getclause.ru и в Word Add-in одновременно
