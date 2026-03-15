# Clause Design System

> Дизайн-система для юридического AI-ассистента в Word Add-in (320px task pane) и лендинга.
>
> **Референсы**: Claude (типографика, иконки, UI-паттерны) + Rows.com (цвета)

## Философия

Тёплый, органичный, профессиональный. Не холодный корпоративный SaaS, а уютный инструмент, которому доверяешь. Бумажно-документный feel через кремовые фоны. Уверенный, но дружелюбный тон.

> **Claude brand DNA** (по Geist / Anthropic): шрифты Styrene (sans) + Tiempos (serif) от Commercial Type и Klim Type Foundry — "technically refined and charmingly quirky". Иллюстрации hand-drawn, подчёркивающие human-centered подход. Тёплые цвета вместо холодной tech-эстетики. "The spark" — hand-illustrated asterisk, статичный при ожидании, анимированный при ответе.
>
> Мы НЕ копируем Claude, а вдохновляемся подходом: serif для display, sans для UI, тёплые цвета, органичные формы. Цвета берём из Rows.com.

---

## 1. Цветовая палитра

### Primitive Tokens

```css
/* Burgundy scale (из Rows) */
--color-burgundy-900: #3A032D;
--color-burgundy-800: #4D0A3D;
--color-burgundy-700: #61124D;
--color-burgundy-100: #F5E6F0;

/* Coral scale (из Rows) */
--color-coral-500: #FE5537;
--color-coral-600: #E54A2F;
--color-coral-400: #FF7A62;
--color-coral-100: #FFE8E3;

/* Yellow scale (из Rows) */
--color-yellow-500: #FFC800;
--color-yellow-400: #FFD633;
--color-yellow-100: #FFF5CC;

/* Cream / Neutral warm scale */
--color-cream-50: #FAF7F2;
--color-cream-100: #F3EBDD;
--color-cream-200: #E8DCC8;

/* Neutral scale */
--color-white: #FFFFFF;
--color-gray-50: #FAFAF8;
--color-gray-100: #F3F3F0;
--color-gray-200: #E5E5E0;
--color-gray-300: #D4D4CC;
--color-gray-400: #A3A39A;
--color-gray-500: #737370;
--color-gray-600: #545450;
--color-gray-700: #3D3D3A;
--color-gray-800: #272724;
--color-gray-900: #1A1A17;

/* Status */
--color-green-500: #22C55E;
--color-red-500: #EF4444;
```

### Semantic Tokens

```css
/* Backgrounds */
--bg-primary: var(--color-cream-50);      /* основной фон — тёплый кремовый */
--bg-secondary: var(--color-cream-100);   /* секции, карточки на фоне */
--bg-surface: var(--color-white);         /* карточки, инпуты, чат-баблы */
--bg-inverse: var(--color-burgundy-900);  /* тёмные секции, футер */
--bg-subtle: var(--color-gray-50);        /* hover-состояния */

/* Text */
--text-primary: var(--color-gray-900);
--text-secondary: var(--color-gray-600);
--text-muted: var(--color-gray-400);
--text-inverse: var(--color-white);
--text-brand: var(--color-burgundy-900);

/* Accent / Interactive */
--color-accent: var(--color-coral-500);         /* CTA, ссылки, активные элементы */
--color-accent-hover: var(--color-coral-600);
--color-accent-subtle: var(--color-coral-100);  /* фон для акцентных badge */
--color-highlight: var(--color-yellow-500);     /* выделения, бейджи, рекомендации */
--color-highlight-subtle: var(--color-yellow-100);

/* Borders */
--border-primary: var(--color-gray-200);
--border-secondary: var(--color-gray-100);
--border-focus: var(--color-coral-500);

/* Status */
--color-success: var(--color-green-500);
--color-error: var(--color-red-500);
```

### Component Tokens

```css
/* Chat */
--chat-bg: var(--bg-primary);
--chat-bubble-user-bg: var(--color-burgundy-900);
--chat-bubble-user-text: var(--text-inverse);
--chat-bubble-ai-bg: var(--bg-surface);
--chat-bubble-ai-text: var(--text-primary);
--chat-bubble-ai-border: var(--border-secondary);
--chat-input-bg: var(--bg-surface);
--chat-input-border: var(--border-primary);
--chat-input-focus-border: var(--border-focus);

/* Buttons */
--button-primary-bg: var(--color-accent);
--button-primary-text: var(--text-inverse);
--button-primary-hover: var(--color-accent-hover);
--button-secondary-bg: transparent;
--button-secondary-text: var(--text-brand);
--button-secondary-border: var(--border-primary);

/* Cards */
--card-bg: var(--bg-surface);
--card-border: var(--border-secondary);
--card-radius: var(--radius-lg);
```

---

## 2. Типографика

### Референс: Claude typography

Claude использует **Tiempos Text** (serif, Klim Type Foundry) для чата и body, **Styrene** (sans-serif, Commercial Type) для UI-элементов. Оба — коммерческие. Мы используем бесплатные аналоги, сохраняющие тот же характер.

### Шрифты

```css
--font-display: 'Source Serif 4', 'Georgia', serif;
--font-body: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
--font-chat: 'Source Serif 4', 'Georgia', serif;  /* serif в чате как у Claude */
--font-mono: 'JetBrains Mono', 'SF Mono', 'Consolas', monospace;
```

> **Source Serif 4** (Google Fonts) — бесплатный аналог Tiempos: тёплый, гуманистичный serif. Для display-заголовков и чат-сообщений.
> **Inter** (Google Fonts) — бесплатный аналог Styrene: чистый геометрический sans-serif. Для UI-элементов, labels, навигации.
> **Стратегия**: serif в чате (как Claude) создаёт ощущение документа/юридического текста. Sans-serif для chrome/UI.

### Шкала размеров

```css
--text-xs: 0.75rem;     /* 12px — timestamps, captions */
--text-sm: 0.875rem;    /* 14px — secondary text, labels */
--text-base: 1rem;      /* 16px — body, chat messages */
--text-lg: 1.125rem;    /* 18px — subheadings */
--text-xl: 1.25rem;     /* 20px — page titles в task pane */
--text-2xl: 1.5rem;     /* 24px — landing section heads */
--text-3xl: 2rem;       /* 32px — landing hero */
--text-4xl: 2.5rem;     /* 40px — landing hero large */
--text-5xl: 3rem;       /* 48px — landing hero XL */
```

### Line Heights

```css
--leading-tight: 1.2;    /* заголовки */
--leading-normal: 1.5;   /* body text */
--leading-relaxed: 1.65; /* длинные тексты, чат */
```

### Font Weights

```css
--font-regular: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
```

### Применение

| Элемент | Шрифт | Размер | Weight | Line Height |
|---------|-------|--------|--------|-------------|
| Лендинг hero | display | text-5xl | bold | tight |
| Лендинг секция | display | text-2xl | semibold | tight |
| Task pane заголовок | body | text-xl | semibold | tight |
| Body text | body | text-base | regular | normal |
| Chat message (AI) | chat (serif) | text-base | regular | relaxed |
| Chat message (user) | body | text-base | regular | normal |
| Label | body | text-sm | medium | normal |
| Caption / timestamp | body | text-xs | regular | normal |
| Section overline | body | text-xs | semibold | normal + `letter-spacing: 0.05em; text-transform: uppercase` |
| Code | mono | text-sm | regular | relaxed |

---

## 3. Spacing

8px grid. Для 320px task pane — padding 12-16px, оставляя ~288-296px контента.

```css
--space-0: 0;
--space-0.5: 0.125rem;  /* 2px */
--space-1: 0.25rem;     /* 4px */
--space-1.5: 0.375rem;  /* 6px */
--space-2: 0.5rem;      /* 8px */
--space-3: 0.75rem;     /* 12px */
--space-4: 1rem;        /* 16px */
--space-5: 1.25rem;     /* 20px */
--space-6: 1.5rem;      /* 24px */
--space-8: 2rem;        /* 32px */
--space-10: 2.5rem;     /* 40px */
--space-12: 3rem;       /* 48px */
--space-16: 4rem;       /* 64px */
--space-20: 5rem;       /* 80px */
--space-24: 6rem;       /* 96px */
```

### Применение

| Контекст | Значение |
|----------|----------|
| Task pane padding (horizontal) | space-3 (12px) или space-4 (16px) |
| Между сообщениями чата | space-3 (12px) |
| Padding внутри чат-бабла | space-3 h / space-2 v |
| Между секциями (task pane) | space-6 (24px) |
| Между секциями (landing) | space-16–space-24 |
| Gap между мелкими элементами | space-2 (8px) |
| Input padding | space-3 h / space-2.5 v |

---

## 4. Border Radius

```css
--radius-none: 0;
--radius-sm: 0.25rem;   /* 4px — мелкие элементы */
--radius-md: 0.5rem;    /* 8px — кнопки, инпуты */
--radius-lg: 0.75rem;   /* 12px — карточки, баблы */
--radius-xl: 1rem;      /* 16px — модалки */
--radius-2xl: 1.5rem;   /* 24px — большие карточки landing */
--radius-full: 9999px;  /* pill-кнопки, badge */
```

### Применение

| Элемент | Radius |
|---------|--------|
| Кнопка | radius-md |
| Инпут | radius-md |
| Чат-бабл | radius-lg |
| Карточка | radius-lg |
| Badge / tag | radius-full |
| Аватар | radius-full |
| Landing секция | radius-2xl |

---

## 5. Shadows

Минимальные (как у Claude). Преимущественно flat-дизайн — depth через background color и border.

```css
--shadow-none: none;
--shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.04);
--shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.04);
--shadow-md: 0 4px 6px rgba(0, 0, 0, 0.05), 0 2px 4px rgba(0, 0, 0, 0.03);
--shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.06), 0 4px 6px rgba(0, 0, 0, 0.03);
```

### Применение

| Элемент | Shadow |
|---------|--------|
| Карточки (task pane) | shadow-none или shadow-xs + border |
| Карточки (landing) | shadow-sm |
| Dropdown / popover | shadow-md |
| Modal / dialog | shadow-lg |
| Кнопки | shadow-none |
| Input focus | shadow-none (используем border-color) |

---

## 6. Иконки

Стиль вдохновлён Claude: **органичные, слегка от руки** (hand-drawn feel), тонкие линии.

### Рекомендации

- **Библиотека**: [Phosphor Icons](https://phosphoricons.com/) — вариант "Light" или "Thin" для основного UI, "Regular" для акцентов
- **Stroke width**: 1.5px (light/thin feel, как у Claude)
- **Size**: 20px для inline, 24px для навигации, 16px для мелких элементов
- **Color**: наследует `currentColor` (текстовые цвета)
- **Стиль**: никаких заполненных (filled) иконок в основном UI, только outline

### Ключевые иконки

| Действие | Иконка |
|----------|--------|
| Отправить сообщение | ArrowUp (в circle) или PaperPlaneRight |
| Остановить генерацию | Stop (square) |
| Копировать | Copy |
| Настройки | GearSix |
| Документ | FileText |
| Выйти | SignOut |
| Назад | ArrowLeft |
| Меню | List |
| Закрыть | X |

---

## 7. Анимация

Как Claude — плавные, с замедлением. Уважаем `prefers-reduced-motion`.

```css
--duration-fast: 150ms;
--duration-normal: 250ms;
--duration-slow: 400ms;
--duration-slower: 600ms;

--ease-default: cubic-bezier(0.25, 0.1, 0.25, 1);
--ease-out: cubic-bezier(0.16, 1, 0.3, 1);  /* expo-out — из Claude */
--ease-in-out: cubic-bezier(0.45, 0, 0.55, 1);
```

### Применение

| Элемент | Duration | Easing |
|---------|----------|--------|
| Hover-эффекты | fast | default |
| Появление элементов | normal | ease-out |
| Slide-in панели | slow | ease-out |
| Стриминг текста (fade-in слов) | fast | ease-out |
| Skeleton loading pulse | slower | ease-in-out |

```css
@media (prefers-reduced-motion: reduce) {
  * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
```

---

## 8. Z-Index Scale

```css
--z-base: 0;
--z-dropdown: 10;
--z-sticky: 20;
--z-overlay: 40;
--z-modal: 100;
--z-toast: 1000;
```

---

## 9. Chat UI — Core Product

> Чат — это продукт. Каждая деталь здесь критична.

### 9.0 Layout (Task Pane 320–500px)

```
┌──────────────────────────────┐  ← 320-500px
│ ┌──────────────────────────┐ │
│ │  ✦ Clause        ≡ menu  │ │  44px — header
│ ├──────────────────────────┤ │
│ │                          │ │
│ │   [ AI message ]         │ │  flex-1
│ │                          │ │  overflow-y: auto
│ │         [ User message ] │ │  scroll-behavior: smooth
│ │                          │ │
│ │   [ AI streaming... ]   │ │
│ │                          │ │
│ ├──────────────────────────┤ │
│ │  ┌────────────────────┬─┐│ │
│ │  │ Спросите...        │↑││ │  Composer area
│ │  └────────────────────┴─┘│ │  sticky bottom
│ └──────────────────────────┘ │
└──────────────────────────────┘

Horizontal padding: 12px (320px) → 16px (500px)
Content width: 296px → 468px
```

**Scroll behavior:**
- Auto-scroll к новым сообщениям при стриминге
- Если юзер проскроллил вверх — НЕ скроллить (он читает историю)
- Кнопка "↓ Новое сообщение" при скролле вверх + новом контенте
- `scroll-behavior: smooth` для программного скролла
- `overscroll-behavior: contain` — предотвращает "escape" скролла в Word

### 9.1 Chat Bubble (AI)

```
  ✦
  AI ответ с поддержкой **markdown**,
  таблиц и списков.

  • Пункт 1
  • Пункт 2

  ┌──────────────────────────────┐
  │  SELECT * FROM contracts     │
  │  WHERE status = 'active'     │
  │                         📋  │
  └──────────────────────────────┘

  12:34
```

**Стиль:**
- Background: **нет бабла** — текст на фоне чата (как Claude, не как WhatsApp)
- Аватар/иконка: ✦ (spark) слева, `--text-muted`, 16px
- Font: `--font-chat` (serif), `--text-base`, `--leading-relaxed`
- Ширина: 100% (task pane узкий, не ограничиваем)
- Timestamp: `--text-xs`, `--text-muted`, появляется on hover
- Отступ от края: 0 (текст идёт в полную ширину контента)
- Между сообщениями: `--space-6` (24px)

**Markdown rendering:**
- Заголовки: `--font-body` (sans), `--font-semibold`
- Списки: indent `--space-4`, bullet `--text-muted`
- Жирный/курсив: стандартный
- Ссылки: `--color-accent`, underline on hover
- Таблицы: горизонтальный скролл `overflow-x: auto`, `--text-sm`
- Код inline: `--font-mono`, `--bg-secondary`, `--radius-sm`, padding 2px 6px
- Код block: `--font-mono`, `--text-sm`, `--bg-inverse` (тёмный фон), `--radius-lg`, padding `--space-3`. Кнопка копирования в правом верхнем углу. Syntax highlighting.

### 9.2 Chat Bubble (User)

```
                    Проверь реквизиты
                    в пункте 3.2
                                 12:35
```

**Стиль:**
- Background: `--chat-bubble-user-bg` (burgundy-900)
- Text: `--chat-bubble-user-text` (white)
- Radius: `--radius-xl` (16px)
- Padding: `--space-3` (12px)
- Max-width: 85%
- Alignment: right (flex-end)
- Font: `--font-body` (sans), `--text-base`
- Timestamp: `--text-xs`, `rgba(255,255,255,0.6)`, под баблом справа

### 9.3 Composer (Input Area)

Главный интерактивный элемент. Должен ощущаться premium.

```
┌─────────────────────────────────────────┐
│                                         │
│  Спросите о документе...          📎  ↑ │
│                                         │
└─────────────────────────────────────────┘
```

**Стиль:**
- Background: `--bg-surface` (white)
- Border: 1px `rgba(0,0,0,0.08)` — subtle, как у Claude
- Focus: border `--border-focus` (coral), no outline
- Radius: `--radius-xl` (16px) — крупный, как у Claude `rounded-2xl`
- Shadow: `0 0.25rem 1.25rem rgba(0,0,0,0.035)` — лёгкая тень вверх
- Min height: 44px
- Max height: 120px (потом скролл внутри)
- Padding: `--space-3`
- Textarea: auto-resize по контенту, `--font-body`, `--text-base`
- Placeholder: `--text-muted`, `--font-body`

**Send button:**
- Position: правый нижний угол composer'а
- Size: 36x36px
- Radius: `--radius-md` (8px)
- Default (пусто): `--bg-subtle`, иконка `--text-muted` — disabled look
- Ready (есть текст): `--color-accent` bg, white ArrowUp icon
- Hover: `--color-accent-hover`
- Active: `scale(0.95)` — tactile press feedback
- Transition: `background 150ms ease, transform 100ms ease`

**Attachment button (опционально):**
- Position: левый нижний угол
- Size: 36x36px
- Border: 1px `rgba(0,0,0,0.08)`
- Иконка: Paperclip, `--text-secondary`

**Keyboard:**
- Enter → отправить
- Shift+Enter → новая строка
- Escape → blur

### 9.4 Streaming & Loading States

Самая важная микро-анимация в продукте. Юзер должен чувствовать, что ИИ "думает" и "печатает".

#### Фаза 1: Thinking (0–2 сек после отправки)

```
  ✦  ● ● ●
```

- Три точки с bounce-анимацией (как Claude)
- Длительность: показываем пока не придёт первый токен
- Fade-in: `opacity 0→1`, `200ms`, `ease-out`

```css
.thinking-dots span {
  display: inline-block;
  width: 6px; height: 6px;
  border-radius: 50%;
  background: var(--color-accent);  /* coral — заметнее чем gray */
  animation: thinking-bounce 1.4s ease-in-out infinite;
}
.thinking-dots span:nth-child(2) { animation-delay: 0.16s; }
.thinking-dots span:nth-child(3) { animation-delay: 0.32s; }

@keyframes thinking-bounce {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
  30% { transform: translateY(-4px); opacity: 1; }
}
```

#### Фаза 2: Streaming (получаем токены)

**Smooth text streaming** — текст появляется посимвольно с typewriter эффектом, НЕ чанками:

```
Техника: декаплинг network → visual.
1. Буферизуем пришедшие чанки в parts[]
2. Анимируем видимый текст через requestAnimationFrame
3. Скорость: ~5ms/символ (200 символов/сек) — быстро и читаемо
```

```css
/* Fade-in для каждого нового символа/слова */
.streaming-text .new-char {
  animation: char-appear 150ms ease-out forwards;
}
@keyframes char-appear {
  from { opacity: 0.3; }
  to { opacity: 1; }
}
```

**Streaming cursor** (мигающий курсор в конце):
```css
.streaming-cursor::after {
  content: '▍';
  color: var(--color-accent);
  animation: cursor-blink 1s step-end infinite;
}
@keyframes cursor-blink {
  50% { opacity: 0; }
}
```

#### Фаза 3: Stop Generating

При длинной генерации — кнопка остановки:

```
  ✦  Текст ответа, который стримится...▍

  ┌──────────────────┐
  │  ■  Остановить    │
  └──────────────────┘
```

- Появляется через 2 секунды стриминга (не раньше)
- Position: по центру, под стримящимся текстом
- Border: 1px `--border-primary`, radius `--radius-full`
- Иконка: ■ (Stop square), `--text-secondary`
- Hover: `--bg-subtle`
- По клику: `AbortController.abort()` → SSE закрывается → частичный ответ сохраняется
- Fade-in: `200ms ease-out`

**Смена состояний кнопки (как SAP pattern):**
```
[Отправить ↑] → генерация → [■ Остановить] → завершение → [Отправить ↑]
```

### 9.5 Empty State / Idle

Первое что видит юзер. Должно быть тёплым и помогать начать.

```
         ┌───────────────────────┐
         │                       │
         │      ✦                │  spark icon, 32px
         │                       │  animated: gentle pulse
         │  Чем могу помочь      │  --font-display (serif)
         │  с документом?        │  --text-xl, --font-semibold
         │                       │
         │  ┌─────────────────┐  │
         │  │ 📋 Проверить     │  │  suggestion chip
         │  │    реквизиты     │  │
         │  └─────────────────┘  │
         │  ┌─────────────────┐  │
         │  │ 🔍 Найти ошибки │  │
         │  └─────────────────┘  │
         │  ┌─────────────────┐  │
         │  │ 💡 Объяснить     │  │
         │  │    пункт         │  │
         │  └─────────────────┘  │
         │                       │
         └───────────────────────┘
```

**Suggestion chips:**
- Border: 1px `--border-primary`
- Radius: `--radius-lg` (12px)
- Padding: `--space-2` v / `--space-3` h
- Font: `--text-sm`, `--font-medium`
- Иконка слева: emoji или Phosphor icon, 16px
- Hover: `--bg-subtle`, border `--border-secondary` darker
- Active: `scale(0.98)`
- Width: 100% (стековые, не в ряд — 320px мало для grid)
- Gap: `--space-2` (8px)
- Максимум 3-4 чипа (не перегружать)

**Без документа (нет открытого Word документа):**
```
  ✦

  Откройте документ
  чтобы начать

  Я помогу проверить договор,
  найти ошибки или ответить
  на вопросы по тексту.
```
- Subtitle: `--text-sm`, `--text-secondary`, max 2-3 строки

**Spark icon анимация (idle):**
```css
.spark-idle {
  animation: spark-breathe 3s ease-in-out infinite;
}
@keyframes spark-breathe {
  0%, 100% { transform: scale(1); opacity: 0.7; }
  50% { transform: scale(1.05); opacity: 1; }
}
```

### 9.6 Message Actions

Действия при наведении/tap на AI-сообщение:

```
  AI ответ текст...
                          [📋] [🔄] [📌]
```

- Появляются on hover (desktop) или on tap (mobile)
- Position: под сообщением, справа
- Size: 28x28px per action
- Radius: `--radius-sm`
- Background: transparent → `--bg-subtle` on hover
- Gap: `--space-1` (4px)
- Fade-in: `opacity 0→1, 150ms`

**Действия:**
| Иконка | Действие | Feedback |
|--------|----------|----------|
| 📋 Copy | Копировать текст | "Скопировано ✓" toast, 2сек |
| 🔄 Retry | Перегенерировать ответ | Заменяет текущий ответ |
| 📌 Insert | Вставить в документ | "Вставлено ✓" toast |

**Copy feedback (micro-interaction):**
```css
/* Иконка меняется: Copy → Check → Copy */
.copy-btn.copied .icon { animation: copy-success 200ms ease-out; }
@keyframes copy-success {
  0% { transform: scale(0.8); }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); }
}
```

### 9.7 Error States

```
  ✦
  ⚠ Не удалось получить ответ.
  Проверьте подключение к интернету.

  [ Попробовать снова ]
```

- Background: `--color-error` @ 5% opacity
- Border-left: 3px `--color-error`
- Padding: `--space-3`
- Иконка: ⚠ `--color-error`
- Text: `--text-primary`
- Retry button: inline, `--text-sm`, `--color-accent`, underline

**Потеря соединения во время стриминга:**
- Частичный ответ сохраняется (не удаляется!)
- Под частичным ответом: "Соединение потеряно. [Продолжить ↻]"
- При reconnect: возможность продолжить с того же места

### 9.8 Scroll-to-bottom FAB

Когда юзер скроллит вверх по истории и появляется новый контент:

```css
.scroll-to-bottom {
  position: sticky;
  bottom: 80px; /* над composer'ом */
  left: 50%;
  transform: translateX(-50%);
  width: 36px; height: 36px;
  border-radius: var(--radius-full);
  background: var(--bg-surface);
  border: 1px solid var(--border-primary);
  box-shadow: var(--shadow-md);
  /* Иконка: ChevronDown */
  animation: fab-appear 200ms var(--ease-out);
}
```

### 9.9 Markdown в 320px — специфика

**Таблицы:**
```css
.chat-table-wrapper {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  margin: var(--space-2) calc(-1 * var(--space-3)); /* full-bleed */
  padding: 0 var(--space-3);
}
.chat-table { font-size: var(--text-sm); white-space: nowrap; }
```
- Горизонтальный скролл с инерцией
- Full-bleed (выходит за padding сообщения)
- `--text-sm` для экономии ширины

**Код-блоки:**
```css
.chat-code-block {
  background: var(--color-gray-900);   /* тёмный фон */
  color: var(--color-gray-50);
  border-radius: var(--radius-lg);
  padding: var(--space-3);
  font-size: var(--text-sm);
  overflow-x: auto;
  margin: var(--space-2) 0;
  position: relative;
}
.chat-code-block .copy-btn {
  position: absolute;
  top: var(--space-2);
  right: var(--space-2);
  opacity: 0;  /* показывается on hover */
}
.chat-code-block:hover .copy-btn { opacity: 1; }
```

**Длинные URL / слова:**
```css
.chat-message { overflow-wrap: anywhere; word-break: break-word; }
```

### 9.10 Button Primary

| State | Background | Text | Border | Shadow |
|-------|-----------|------|--------|--------|
| Default | coral-500 | white | none | none |
| Hover | coral-600 | white | none | none |
| Active | coral-600 + `scale(0.98)` | white | none | none |
| Disabled | gray-200 | gray-400 | none | none |
| Loading | coral-500 @ 70% | spinner | none | none |

- Height: 44px (min touch target)
- Padding: `--space-2` v / `--space-4` h
- Radius: `--radius-md`
- Font: `--text-base`, `--font-medium`
- Transition: `background 150ms ease, transform 100ms ease`

### 9.11 Button Secondary

| State | Background | Text | Border |
|-------|-----------|------|--------|
| Default | transparent | burgundy-900 | gray-200 |
| Hover | gray-50 | burgundy-900 | gray-300 |
| Active | gray-100 + `scale(0.98)` | burgundy-900 | gray-300 |
| Disabled | transparent | gray-400 | gray-200 |

### 9.12 Section Overline (Landing)

```css
.overline {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--text-muted);
}
```

### 9.13 Toast / Snackbar

Для feedback на действия (Copy, Insert, Error):

```css
.toast {
  position: fixed;
  bottom: calc(80px + var(--space-4)); /* над composer */
  left: 50%; transform: translateX(-50%);
  background: var(--color-gray-800);
  color: var(--text-inverse);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  box-shadow: var(--shadow-md);
  animation: toast-in 200ms var(--ease-out);
  z-index: var(--z-toast);
}
/* Auto-dismiss через 2 секунды */
```

---

## 10. Chat UX Patterns (поведение)

### 10.1 Onboarding (первый запуск)

НЕ модальный тур. Inline-подход:

1. Empty state с suggestion chips (см. 9.5)
2. Ghost text в input: "Например: Проверь реквизиты в договоре"
3. После первого ответа: subtle hint "💡 Совет: нажмите 📌 чтобы вставить в документ"
4. Hints появляются **один раз**, запоминаются в localStorage

### 10.2 Context-Aware Suggestions

Suggestion chips меняются в зависимости от контекста:

| Контекст | Chips |
|----------|-------|
| Договор поставки | "Проверить реквизиты", "Проверить штрафные санкции", "Найти риски" |
| Доверенность | "Проверить полномочия", "Сверить с реестром", "Проверить срок действия" |
| Пустой документ | "Составить договор", "Создать шаблон", "Помощь с документом" |
| Нет документа | "Откройте документ чтобы начать" |

Backend определяет тип документа → возвращает релевантные подсказки.

### 10.3 Auto-scroll Logic

```
ЕСЛИ user_scrolled_up:
  НЕ скроллить
  показать scroll-to-bottom FAB с badge "Новое"
ИНАЧЕ:
  smooth scroll к последнему контенту
  при стриминге: scroll с каждым новым абзацем (не символом)
```

Threshold: юзер считается "scrolled up" если `scrollTop + clientHeight < scrollHeight - 50px`

### 10.4 Keyboard Behavior (Task Pane)

- Input always visible (sticky bottom)
- На iOS/Android: `visualViewport` API для корректной позиции при открытой клавиатуре
- `position: sticky; bottom: 0` + `env(safe-area-inset-bottom)` для iPhone

### 10.5 Responsive Widths

| Width | Изменения |
|-------|-----------|
| 320px | Padding 12px, user bubble max 85%, code block full-bleed |
| 400px | Padding 14px, user bubble max 80% |
| 500px | Padding 16px, user bubble max 75%, timestamp always visible |

---

## 11. Dark Mode (future)

Готовность через semantic tokens. Remap:

```css
[data-theme="dark"] {
  --bg-primary: var(--color-gray-900);
  --bg-secondary: var(--color-gray-800);
  --bg-surface: var(--color-gray-700);
  --text-primary: var(--color-gray-50);
  --text-secondary: var(--color-gray-400);
  --border-primary: var(--color-gray-600);
  /* accent colors remain the same */
}
```

---

## 12. Верифицированные данные (web research)

### Claude UI (assistant-ui clone + brand research)

| Параметр | Значение | Источник |
|----------|----------|----------|
| Шрифт чата | Tiempos Text (serif) | x.com/@yugacohler, geist.co/work/anthropic |
| Шрифт UI | Styrene (sans-serif) | geist.co/work/anthropic |
| Light bg | `#F5F5F0` (warm beige) | assistant-ui.com Claude clone |
| Dark bg | `#2b2a27` | assistant-ui.com Claude clone |
| Accent | `#ae5630` (terracotta) | assistant-ui.com Claude clone |
| User bubble | `#DDD9CE` (light) / `#393937` (dark) | assistant-ui.com Claude clone |
| Composer border | `rgba(0,0,0,0.08)` | assistant-ui.com Claude clone |
| Composer shadow | `0 0.25rem 1.25rem rgba(0,0,0,0.035)` | assistant-ui.com Claude clone |
| Composer radius | `rounded-2xl` (~16px) | assistant-ui.com Claude clone |
| Send button | `#ae5630`, `rounded-lg` | assistant-ui.com Claude clone |
| Easing | `cubic-bezier(0.165, 0.85, 0.45, 1)` | assistant-ui.com Claude clone |
| Иллюстрации | Hand-drawn, pencil-sketch | claude.com/product, kinfolk |
| Spark icon | Hand-illustrated asterisk, animated | medium/@dialohg |
| CSS класс body | `font-serif bg-[#F5F5F0]` | assistant-ui.com |

### Rows.com (цвета)

| Параметр | Значение | Источник |
|----------|----------|----------|
| Brand burgundy | `#3A032D` | rows.com HTML |
| CTA coral | `#FE5537` | rows.com HTML |
| Highlight yellow | `#FFC800` | rows.com HTML |
| Background cream | `#F3EBDD` | rows.com HTML |
| Градиенты | Нет — flat color blocks | визуальный анализ |

### Наши адаптации

| Claude оригинал | Наша замена | Почему |
|-----------------|-------------|--------|
| Tiempos Text (коммерч.) | Source Serif 4 (бесплатный) | Близкий характер, Google Fonts |
| Styrene (коммерч.) | Inter (бесплатный) | Чистый geometric sans, широко доступен |
| Terracotta `#ae5630` | Coral `#FE5537` (из Rows) | Цвета из Rows, но тот же warm feel |
| Beige bg `#F5F5F0` | Cream bg `#FAF7F2` | Чуть теплее, ближе к Rows cream |
| User bubble `#DDD9CE` | Burgundy `#3A032D` (из Rows) | Более контрастный, brand color |

---

## Референсные скриншоты

| Файл | Описание |
|------|----------|
| `ref-claude/docs-home.png` | Claude docs — типографика, карточки, spacing |
| `ref-claude/anthropic-claude.png` | Claude marketing — serif headings, иллюстрации, warm feel |
| `ref-rows/ai-full.png` | Rows AI — цветовая палитра, cream bg, coral CTA |
| `ref-rows/home-full.png` | Rows home — карточки, yellow accents |
| `ref-rows/pricing.png` | Rows pricing — тёмные секции, таблицы |
