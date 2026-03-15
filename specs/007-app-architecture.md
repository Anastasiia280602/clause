# Архитектура приложения (app.getclause.ru)

> Статус: `draft`

## Контекст

Clause работает в двух контекстах: браузер (web dashboard) и Word Add-in (task pane). Оба живут на `app.getclause.ru` как один React app с двумя layout'ами. Auth, API, localStorage — общие.

## Архитектура

```
getclause.ru                    — Astro лендинг (маркетинг)
app.getclause.ru/login          — общий auth (адаптируется под контекст)
app.getclause.ru/addin/*        — AddinLayout (320px task pane, чат)
app.getclause.ru/dashboard/*    — DashboardLayout (full-width, sidebar)
app.getclause.ru/api/*          — Fastify backend (proxy через nginx)
```

## Два flow

### Flow 1: Web (браузер)
1. Пользователь на `getclause.ru` → кликает "Попробовать" / "Вход"
2. → `app.getclause.ru/login` — регистрация/логин
3. → `app.getclause.ru/dashboard/` — первый раз: гайд по установке Word Add-in
4. Dashboard: личный кабинет, оплата, статистика, настройки
5. Чат с документом в браузере **НЕ** доступен — только в Word

### Flow 2: Add-in (внутри Word)
1. Пользователь открывает Word → запускает Clause
2. Add-in загружается в task pane (iframe, 320px)
3. Если не авторизован → экран логина прямо в task pane
4. → Чат с документом (основной экран)
5. Billing/settings → открываются **в браузере** (внешняя ссылка)

## Детекция контекста

```ts
// Office.onReady() — official API
Office.onReady((info) => {
  isOfficeHost = info.host !== null; // "Word" | null
});
```

- `/addin/*` в обычном браузере → redirect на `/dashboard/`
- `/dashboard/*` из add-in → открывается в браузере (не в task pane)

## Auth

### Общее
- Один бэкенд, одни токены, один пользователь
- localStorage на `app.getclause.ru` — общий для браузера и add-in (same origin)
- Если залогинен в браузере → уже залогинен в add-in и наоборот

### Браузер
- Стандартный OAuth redirect (Яндекс / Google) или email/password
- После логина → `/dashboard/`

### Add-in
- Email/password — прямо в task pane (320px форма)
- OAuth — **открывает браузер** (пользователь уже залогинен в Яндекс/Google, один клик). Реализовано, работает хорошо.

## Роуты

```
/login                → AuthPage
/auth/callback        → OAuth callback

/dashboard/           → DashboardLayout
  /dashboard/         → Welcome + "Установите Word Add-in" (первый раз)
  /dashboard/billing  → Подписка, оплата (YooKassa)
  /dashboard/usage    → Статистика, история
  /dashboard/settings → Профиль, пароль, настройки

/addin/               → AddinLayout (320px)
  /addin/             → Чат (основной экран)
  /addin/settings     → Быстрые настройки + ссылки в браузер для billing
```

## Внешние ссылки из add-in

Все "тяжёлые" страницы (billing, полные настройки, оферта, privacy) открываются **в браузере**, а не в task pane:
- `window.open('https://app.getclause.ru/dashboard/billing', '_blank')`
- Аналогично OAuth уже работает через браузер

## First-time experience

### Браузер
- После первого логина → `/dashboard/` с welcome-экраном
- "Чтобы начать, установите Clause в Word" + ссылка на AppSource + инструкция
- Кнопка "Я уже установил" → обычный dashboard

### Add-in
- После первого логина → сразу чат
- Onboarding: 1 экран "Я анализирую открытый документ. Задайте вопрос или выберите проверку."
- Нет упоминания установки (он уже внутри Word)

## UI/UX требования (из аудита)

### Auth экран — привести к design system
- [ ] Логотип: использовать logo-full-v2.svg (сейчас broken img)
- [ ] Кнопка "Войти": стиль btn-cta (жёлтый маркер highlight.svg), не бордовый solid
- [ ] Убрать оранжевый цвет — "Нет аккаунта? Создать" и ссылки должны использовать `--c-coral` или `--c-text`
- [ ] Шрифт заголовков: Lora (--font-display), сейчас только Inter
- [ ] Оценка надёжности пароля при регистрации (полоска: слабый/средний/сильный)
- [ ] Логотип Яндекса обрезан — проверить размеры иконки
- [ ] Dark mode: поддержать через CSS vars (как на лендинге)
- [ ] Visible labels над инпутами (не placeholder-only) — сделано
- [ ] autocomplete атрибуты — сделано

### Dashboard (новое)
- [ ] Sidebar navigation (desktop) / bottom nav (mobile)
- [ ] Стиль: те же цвета и шрифты что на лендинге (бордовый, лимонный, Lora + Inter)
- [ ] Responsive: от 320px (add-in dialog) до 1440px (desktop)

### Add-in
- [ ] Уже реализован чат, работает
- [ ] Settings: минимальная страница с ссылками в браузер

## Техническая реализация

### Один React app
- React Router с layout switching
- `/addin/*` → `<AddinLayout>` (320px, minimal chrome)
- `/dashboard/*` → `<DashboardLayout>` (full-width, sidebar)
- `/login` → `<AuthPage>` (адаптивный)

### Vite build
- `base: '/addin/'` для add-in совместимости (уже настроено)
- Или убрать base и настроить nginx для всех путей

### Office.js
- Уже подключен в add-in
- Добавить `Office.onReady()` контекст-провайдер
- Protect `/addin/*` routes от браузера

## Открытые вопросы

- [ ] Как переключать между экранами? Подключать библиотеку навигации или просто смотреть на адрес страницы?
- [ ] Личный кабинет — собирать вместе с add-in или как отдельное приложение?
- [ ] Оплата — встраивать форму YooKassa прямо на страницу или перенаправлять на их сайт?

## Критерии приёмки

- [ ] `app.getclause.ru/login` — работает, дизайн соответствует landing
- [ ] `app.getclause.ru/dashboard/` — welcome + install guide
- [ ] `app.getclause.ru/addin/` — чат (только в Word, в браузере redirect)
- [ ] OAuth работает из обоих контекстов
- [ ] Dark mode на auth экране
- [ ] Password strength indicator при регистрации
- [ ] Billing/settings из add-in → открываются в браузере
