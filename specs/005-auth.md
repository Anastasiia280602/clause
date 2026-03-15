# Авторизация

> Статус: `in-progress`

## Контекст

Единая система авторизации для Word Add-in (`app.getclause.ru/addin`) и веб-приложения (`app.getclause.ru`). Долгоживущая сессия — пользователь логинится один раз и не должен делать это повторно при каждом запуске Word.

## Архитектура

```
app.getclause.ru/login     — веб-логин (React SPA)
app.getclause.ru/addin     — Word Add-in (тот же React, другой layout)
api.getclause.ru            — Fastify backend (auth + chat API)
getclause.ru                — Astro лендинг (кнопка "Вход" → app.getclause.ru/login)
```

## Требования

### Функциональные
- [x] OAuth авторизация: Яндекс ID + Google
- [x] Email/password регистрация + логин
- [x] Долгоживущий refresh token (90 дней)
- [x] Access token (1 час) + автоматический refresh
- [ ] JWT в каждом API запросе (Authorization: Bearer) — **chat routes не защищены**
- [x] Auth middleware на backend
- [x] Экран авторизации в add-in
- [ ] Экран авторизации на лендинге / app.getclause.ru
- [x] Выход (инвалидация refresh token)
- [x] Галочка согласия на рассылку

### Безопасность (из аудита)
- [ ] Auth middleware на ВСЕ chat routes (сейчас полностью открыты)
- [ ] CORS: ограничить origin до app.getclause.ru и getclause.ru
- [ ] Rate limiting: /login (5/мин), /register (3/мин), /refresh (10/мин)
- [ ] Refresh token lookup по userId + tokenId, не O(N) bcrypt scan
- [ ] postMessage: указать конкретный origin вместо '*'
- [ ] JWT verify: указать algorithms: ["HS256"]
- [ ] Очистка expired authSessions и refreshTokens (cron или TTL)
- [ ] Валидация email формата (regex)
- [ ] Index на refreshTokens.userId и users(provider, providerId)

### Frontend (из аудита)
- [ ] Убрать hardcoded API_BASE="" из AuthScreen.tsx, использовать config.ts
- [ ] Передавать Authorization header в useChat.ts
- [ ] 401 interceptor: auto-refresh или redirect на логин
- [ ] autocomplete атрибуты на инпутах
- [ ] Visible labels (не placeholder-only)
- [ ] Лого v2 + dark mode switching
- [ ] Кнопка в стиле btn-cta (жёлтый маркер)

### Граничные случаи
- [x] Истёкший access token → автоматический refresh
- [ ] Истёкший refresh token → redirect на логин (нет interceptor)
- [x] Первый вход через OAuth → автоматическая регистрация
- [x] Несколько устройств → каждое имеет свой refresh token
- [x] Закрытие/открытие Word → сессия сохраняется (localStorage)

## Решения

- **OAuth**: Яндекс ID + Google
- **JWT**: access (1ч) + refresh (90д), HS256, secret из env
- **Хранение (add-in)**: localStorage
- **БД**: users, refresh_tokens в PostgreSQL
- **Домен**: app.getclause.ru для всего приложения
- **API**: api.getclause.ru (или app.getclause.ru/api)

## Критерии приёмки

- [ ] Все chat routes защищены auth middleware
- [ ] CORS ограничен
- [ ] Rate limiting на auth endpoints
- [ ] Frontend передаёт token в API
- [ ] 401 → auto-refresh → retry или logout
- [ ] Auth UI соответствует design system (жёлтый маркер, Lora, лого v2)
- [ ] Работает на app.getclause.ru и в Word Add-in
