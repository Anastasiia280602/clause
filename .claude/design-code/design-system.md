# Clause Landing — Design System

Извлечено из кода 2026-03-15. Источник истины: `landing/src/styles/global.css` + компоненты.

---

## 1. Цветовая палитра

### Design Tokens (`@theme` block в global.css)

| Token | Значение |
|---|---|
| `--color-burgundy-900` | `#3A032D` |
| `--color-coral-500` | `#FE5537` |
| `--color-coral-100` | `#FFE8E3` |
| `--color-yellow-500` | `#FFE066` |
| `--color-yellow-400` | `#FFD633` |
| `--color-yellow-100` | `#FFF5CC` |
| `--color-cream-50` | `#FAF7F2` |

### Семантические переменные (CSS custom properties)

| Переменная | Light (`:root`) | Dark (`[data-theme="dark"]`) | Назначение |
|---|---|---|---|
| `--c-bg` | `#FAF7F2` | `#18101A` | Фон страницы |
| `--c-surface` | `#FFFFFF` | `#221828` | Карточки, поверхности |
| `--c-accent` | `#3A032D` | `#3A032D` (без изменений) | Accent-блоки: TrustBar, CTA, Pricing Pro, Footer |
| `--c-heading` | `#3A032D` | `#E8E0E8` | Заголовки |
| `--c-text` | `#1A1A17` | `#E8E0E8` | Основной текст |
| `--c-text-2` | `#545450` | `#B0A0B8` | Вторичный текст (описания) |
| `--c-text-3` | `#A3A39A` | `#786878` | Третичный (overline, роли в отзывах) |
| `--c-text-4` | `#D4D4CC` | `#504050` | Четвертичный (неактивные фичи в тарифах) |
| `--c-border` | `#E5E5E0` | `#3A2A3E` | Границы карточек, разделители |
| `--c-border-subtle` | `#F3F3F0` | `#2A1C2E` | Тонкие разделители внутри карточек |
| `--c-coral` | `#FE5537` | `#FF6B4F` | Акцент (чекмарки в тарифах) |
| `--c-yellow` | `#FFE066` | `#FFE066` (без изменений) | Кнопки CTA, бейдж "Популярный" |
| `--c-yellow-hover` | `#FFE88A` | `#FFE88A` (без изменений) | (определена, но не используется в CSS) |
| `--c-btn-text` | `#3A032D` | `#18101A` | Текст на жёлтых кнопках |

### Что НЕ меняется при переключении темы
- `--c-accent` остаётся `#3A032D` — accent-блоки всегда бургунди
- `--c-yellow` / `--c-yellow-hover` — кнопки всегда жёлтые
- Все accent-block секции (TrustBar, CTA, Footer, Pricing Pro) — фиксированный стиль

### Дополнительные цвета в SVG-иллюстрациях (Features)
- `#22C55E` — зелёные галочки (ОК) в таблице проверки реквизитов
- `#B8860B` — текст "Средний" риск (жёлтая метка)
- `#92750a` — текст "Штраф без ограничения" в Hero SVG

---

## 2. Типографика

### Шрифты

| Роль | CSS-переменная | Значение | Фоллбэки |
|---|---|---|---|
| Display (заголовки) | `--font-display` | `Lora` | `Georgia`, `serif` |
| Body (текст) | `--font-body` | `Inter` | `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `sans-serif` |

### Google Fonts URL

```
https://fonts.googleapis.com/css2?family=Lora:wght@400;600;700&family=Inter:wght@400;500;600&display=swap&subset=cyrillic
```

### Размеры (Tailwind-классы, извлечённые из компонентов)

| Элемент | Классы | Компонент |
|---|---|---|
| Hero overline | `text-xs font-semibold tracking-widest uppercase` | Hero |
| Hero h1 | `text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight` | Hero |
| Hero body | `text-lg` | Hero |
| Секционные h2 | `text-3xl lg:text-4xl font-bold` | Features, Reviews, Pricing, FAQ, CTA |
| Features h3 | `text-xl lg:text-2xl font-bold` | Features |
| Features body | `text-base leading-relaxed` | Features |
| Nav links (desktop) | `text-sm font-medium` | Header |
| Nav links (mobile) | `text-base font-medium` | Header |
| Review quote | `text-base leading-relaxed` (font-display) | Reviews |
| Review name | `text-sm font-medium` | Reviews |
| Review role | `text-xs` | Reviews |
| Pricing tier name | `text-base font-semibold` | Pricing |
| Pricing price | `text-4xl font-bold` (font-display) | Pricing |
| Trust bar items | `text-sm` | TrustBar |
| FAQ question | `font-medium` (inherits base size) | FAQ |
| FAQ answer | `text-base leading-relaxed` | FAQ |
| Footer text | `text-sm` | Footer |
| Footer headings | `text-sm font-semibold uppercase tracking-wider` | Footer |

### Использование font-display vs font-body
- `font-display` (Lora): Hero h1, секционные h2, Features h3, Pricing price, Review quotes, FAQ questions
- `font-body` (Inter): всё остальное (body по умолчанию через `body { font-family: var(--font-body) }`)

---

## 3. Кнопки

### `.btn-cta` — Основная CTA-кнопка

Жёлтая маркерная подсветка через SVG-фон:

```css
.btn-cta {
  display: inline-flex; align-items: center; justify-content: center;
  position: relative;
  background: none;
  color: var(--c-btn-text);    /* #3A032D light / #18101A dark */
  border: none;
  padding: 1rem 2.5rem;
  font-weight: 500;
  cursor: pointer;
  transition: transform 0.15s ease;
  z-index: 1;
}
.btn-cta::before {
  content: '';
  position: absolute;
  inset: -6px -10px;
  z-index: -1;
  background: url('/highlight.svg') no-repeat center / 100% 100%;
}
.btn-cta:hover { transform: scale(1.03); }
```

`highlight.svg` — рукописная жёлтая (`#FFE066`) маркерная фигура, viewBox `0 0 806 186`.

### `.btn-ghost` — Вторичная кнопка

```css
.btn-ghost { border: none; background: none; cursor: pointer; }
.btn-ghost:hover { text-decoration: underline; text-underline-offset: 4px; }
```

Цвет текста задаётся inline: `color: var(--c-text)`.

### Все экземпляры кнопок

| Компонент | Тип | Текст | Дополнительные классы |
|---|---|---|---|
| Header (desktop) | btn-cta | Попробовать | `px-5 py-2 text-sm` |
| Header (mobile) | btn-cta | Попробовать | `px-5 py-3 text-sm` |
| Hero | btn-cta | Попробовать бесплатно | `px-8 py-3 text-base` |
| Hero | btn-ghost | Как это работает | `px-6 py-3 text-base rounded-full` |
| CTA section | btn-cta | Попробовать бесплатно | `px-8 py-3.5 text-lg` |
| Pricing Pro | btn-cta | Подключить | `w-full py-2.5 text-sm font-semibold` |
| Pricing (остальные) | btn-ghost | Начать бесплатно / Подключить | `w-full py-2.5 text-sm font-semibold` |
| Pricing Enterprise | btn-ghost (as `<a>`) | Связаться с нами | `px-6 py-2.5 text-sm font-semibold` |

---

## 4. Логотип

### Файлы в `landing/public/`

| Файл | Описание | Marker fill | Text fill |
|---|---|---|---|
| `logo-full-v2.svg` | Светлый логотип (для светлой темы) | `#FFE066` (жёлтый) | `#3A032D` (бургунди) |
| `logo-full-dark-v2.svg` | Тёмный логотип (для тёмной темы и accent-блоков) | `#3A032D` (бургунди) | `#FFE066` (жёлтый) |
| `highlight.svg` | Маркерная фигура для btn-cta | `#FFE066` | -- |
| `favicon.svg` | Favicon — буква "C" | Marker: `#3A032D`, Text: `#FFE066` | -- |

### Структура логотипа
- Рукописная маркерная фигура (тот же path что в highlight.svg, масштабированный) + текст "Clause" шрифтом Georgia, bold, 38px
- `logo-full-v2.svg`: viewBox `0 0 200 48`, жёлтый маркер, бургунди текст
- `logo-full-dark-v2.svg`: те же размеры, инвертированные цвета — бургунди маркер, жёлтый текст
- `favicon.svg`: viewBox `0 0 32 32`, буква "C", бургунди маркер, жёлтый текст

### Где используется

| Контекст | Файл | Компонент |
|---|---|---|
| Header (светлая тема) | `logo-full-v2.svg` | Header.astro, `.logo-light` |
| Header (тёмная тема) | `logo-full-dark-v2.svg` | Header.astro, `.logo-dark` |
| Footer (всегда accent-block) | `logo-full-dark-v2.svg` | Footer.astro |
| Favicon | `favicon.svg` | Layout.astro |

---

## 5. Компоненты

### Header (`Header.astro`)
- **Назначение**: фиксированная навигация сверху, h-16
- **Прозрачность**: по умолчанию прозрачный фон. На скролле (>10px) добавляются классы `header-scrolled backdrop-blur-lg shadow-xs`
- **Фон при скролле**: `color-mix(in srgb, var(--c-bg) 90%, transparent)` — полупрозрачный с блюром
- **Лого**: два `<img>`, переключаются через JS (display:none)
- **Desktop nav**: `hidden md:flex`, ссылки text-sm, theme toggle, btn-cta
- **Mobile**: CSS-only checkbox burger (`.peer .sr-only`), dropdown с backdrop-blur
- **Burger анимация**: три `<span>` линии, при :checked — первая `translateY(4px) rotate(45deg)`, вторая `opacity: 0`, третья `translateY(-4px) rotate(-45deg)`
- **Dark mode**: автоматически через CSS vars

### Hero (`Hero.astro`)
- **Назначение**: главный экран — текст слева, SVG-иллюстрация справа
- **Layout**: `min-h-[calc(100dvh-44px)]`, grid 1/2 колонки на lg
- **SVG**: viewBox `0 0 520 400`, имитация Word с документом слева и Clause-панелью справа
  - Title bar: `#2B579A` (Word blue) в light, `#1F1F1F` в dark
  - Tab bar: `#1E4B8F` light, `#2D2D2D` dark
  - Ribbon: `#F3F3F3` light, `#333333` dark
  - Traffic lights: `#FF5F57`, `#FFBD2E`, `#28C840`
  - Scan line: линейный градиент с `--color-coral-500` в центре
  - Подсвеченные строки: coral (`--color-coral-100`) и yellow (`--color-yellow-100`)
  - Chat panel: message bubble `--color-burgundy-900`, error cards coral, warning cards yellow
- **3D perspective**: `perspective(1200px) rotateY(-4deg) rotateX(2deg)`, отключается на mobile (<640px)
- **Dark mode override**: `.hero-svg-titlebar`, `.hero-svg-tabbar`, `.hero-svg-ribbon` через `[data-theme="dark"]` selector

### TrustBar (`TrustBar.astro`)
- **Назначение**: бегущая строка с USP
- **Стиль**: `.accent-block` (бургунди фон), `py-3.5`
- **Элементы**: 5 пунктов, дублированные для бесшовного скролла
- **Текст**: `text-sm`, `rgba(255,255,255,0.7)`
- **Иконка**: галочка SVG (stroke currentColor, `w-3.5 h-3.5`, stroke-width 2.5)
- **Разделитель**: точка `·` в `rgba(255,255,255,0.3)`
- **Анимация**: `scroll-trust 25s linear infinite`, пауза при hover

### Features (`Features.astro`)
- **Назначение**: "Как это работает" — 3 шага в zigzag layout
- **Layout**: grid 1/2 на lg, нечётные шаги имеют `lg:order-last` / `lg:order-first` для зигзага
- **SVG-иллюстрации**: 3 inline SVG (viewBox `0 0 480 320`), hand-drawn стиль — wobbly линии, stroke-only
  - Цвета: `currentColor` (наследует `--c-text`) + акценты `#FE5537` (coral) и `#FFE066` (yellow)
  - Scene 1: Word + Clause panel с приветствием
  - Scene 2: подсвеченный ИНН + таблица проверки (green `#22C55E` для ОК, coral для ошибок)
  - Scene 3: 3 подсвеченных риска с dashed connector lines к панели
- **Scroll reveal**: `.reveal` + `.reveal-delay-1` на SVG
- **Dark mode**: автоматически через currentColor

### Reviews (`Reviews.astro`)
- **Назначение**: карусель отзывов
- **Layout**: 6 отзывов, дублированные (12 элементов) для бесшовного скролла
- **Карточки**: `min-w-[280px] max-w-[320px] rounded-xl p-5`, фон `--c-surface`, бордер `--c-border`
- **Цитата**: font-display, `text-base leading-relaxed`
- **Анимация**: `scroll-reviews 45s linear infinite`, пауза при hover

### Pricing (`Pricing.astro`)
- **Назначение**: 4 тарифа в ряд + Enterprise отдельно
- **Layout**: grid 1/2/4 колонки (responsive)
- **Обычный тариф**: `--c-surface` фон, `--c-border` бордер, `rounded-2xl p-6`
- **Pro тариф**: `.accent-block` (бургунди), бейдж "Популярный" (`--c-yellow` фон, `#2A0520` текст), btn-cta
- **Фичи**: `text checkmark` — `--c-yellow` на Pro, `--c-coral` на остальных для включённых; `--c-text-4` / `rgba(255,255,255,0.2)` для выключенных
- **Enterprise**: отдельная строка, surface фон, btn-ghost "Связаться с нами"

### FAQ (`Faq.astro`)
- **Назначение**: аккордеон на `<details>/<summary>`
- **Стиль**: `border-bottom: 1px solid var(--c-border)`, кастомный marker скрыт
- **Иконка**: `+` текстовый символ, `transition-transform duration-200 group-open:rotate-45` (поворачивается в x)
- **Цвета**: вопрос `--c-heading`, ответ `--c-text-2`

### CTA (`Cta.astro`)
- **Назначение**: финальный призыв к действию
- **Стиль**: `.accent-block rounded-3xl py-16 lg:py-24`, текст по центру
- **Декоративный элемент**: `&#10022;` (sparkle) в coral, `opacity-20 text-8xl`, top-right
- **Подтекст**: `rgba(255,255,255,0.7)`
- **Кнопка**: btn-cta, `text-lg`

### Footer (`Footer.astro`)
- **Назначение**: подвал
- **Стиль**: `.accent-block` (бургунди фон, белый текст)
- **Layout**: grid 4 колонки на md
- **Секции**: Brand (лого + слоган), Продукт, Правовое, Контакты
- **Лого**: `logo-full-dark-v2.svg` (всегда тёмная версия — жёлтый текст на бургунди)
- **Текст**: `rgba(255,255,255,0.6)` для заголовков/copyright, `rgba(255,255,255,0.7)` для ссылок
- **Разделитель**: `border-top: 1px solid rgba(255,255,255,0.1)`

---

## 6. Анимации

### @keyframes

| Имя | Длительность/easing | Компонент | Описание |
|---|---|---|---|
| `scan-line` | 8s ease-out infinite | Hero SVG | Коралловая линия сканирует документ сверху вниз (0->420px за 15% цикла) |
| `highlight-1` | 8s ease-out infinite | Hero SVG | Первый highlight (coral-100) появляется на 18%, исчезает на 88% |
| `highlight-2` | 8s ease-out infinite | Hero SVG | Второй highlight (yellow-100) появляется на 28% |
| `highlight-3` | 8s ease-out infinite | Hero SVG | Третий highlight (coral-100) появляется на 38% |
| `annotation-1` | 8s ease-out infinite | Hero SVG | Первая аннотация (fade in + translateY) на 20% |
| `annotation-2` | 8s ease-out infinite | Hero SVG | Вторая аннотация на 30% |
| `annotation-3` | 8s ease-out infinite | Hero SVG | Третья аннотация на 40% |
| `counter-appear` | 8s ease-out infinite | Hero SVG | Счётчик "Найдено: 3 проблемы" на 58% |
| `scroll-reviews` | 45s linear infinite | Reviews | translateX(0) -> translateX(-50%) |
| `scroll-trust` | 25s linear infinite | TrustBar | translateX(0) -> translateX(-50%) |

### CSS-классы анимаций

```
.hero-scan-line      -> scan-line 8s ease-out infinite
.hero-highlight-1    -> highlight-1 8s ease-out infinite
.hero-highlight-2    -> highlight-2 8s ease-out infinite
.hero-highlight-3    -> highlight-3 8s ease-out infinite
.hero-annotation-1   -> annotation-1 8s ease-out infinite
.hero-annotation-2   -> annotation-2 8s ease-out infinite
.hero-annotation-3   -> annotation-3 8s ease-out infinite
.hero-counter        -> counter-appear 8s ease-out infinite
.reviews-track       -> scroll-reviews 45s linear infinite
.trust-track         -> scroll-trust 25s linear infinite
```

### Scroll Reveal

```css
.reveal { opacity: 0; transform: translateY(24px); transition: opacity 0.5s var(--ease-out), transform 0.5s var(--ease-out); }
.reveal.visible { opacity: 1; transform: translateY(0); }
.reveal-delay-1 { transition-delay: 100ms; }
```

Easing: `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)`

IntersectionObserver добавляет `.visible` при появлении. URL-параметр `?noanim` отключает анимации.

### Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
  .reveal { opacity: 1; transform: none; }
  .hero-annotation-1, .hero-annotation-2, .hero-annotation-3, .hero-counter { opacity: 1; transform: none; }
  .hero-highlight-1, .hero-highlight-2, .hero-highlight-3 { fill: var(--color-coral-100) !important; }
}
```

### Другие transition

| Элемент | Transition |
|---|---|
| body bg/color | `background-color 0.3s ease, color 0.3s ease` |
| btn-cta transform | `transform 0.15s ease` |
| Header | `transition-all duration-300` (Tailwind) |
| FAQ icon rotate | `transition-transform duration-200` |
| Burger lines | `transition-all duration-300` |

---

## 7. Dark Theme

### Механизм

1. `<html lang="ru" data-theme="light">` — начальное состояние
2. **Ранний скрипт** (в `<head>`, до рендеринга): проверяет `localStorage.getItem('theme')` или URL-параметр `?dark`, устанавливает `data-theme="dark"` если нужно
3. **Toggle** (`#theme-toggle` в Header): переключает `data-theme`, сохраняет в `localStorage`, переключает:
   - `.dark-icon` / `.light-icon` (hidden toggle)
   - `.logo-light` / `.logo-dark` (display toggle)
4. **CSS**: все цвета через `var(--c-*)`, `[data-theme="dark"]` переопределяет значения

### Что меняется

| Что | Light | Dark |
|---|---|---|
| Фон страницы | `#FAF7F2` (cream) | `#18101A` (тёмный с фиолетовым оттенком) |
| Поверхности | `#FFFFFF` | `#221828` |
| Заголовки | `#3A032D` (бургунди) | `#E8E0E8` (светлый) |
| Текст | `#1A1A17` | `#E8E0E8` |
| Границы | `#E5E5E0` | `#3A2A3E` |
| Coral accent | `#FE5537` | `#FF6B4F` (чуть светлее) |
| Hero Title bar | `#2B579A` (Word blue) | `#1F1F1F` |
| Hero Tab bar | `#1E4B8F` | `#2D2D2D` |
| Hero Ribbon | `#F3F3F3` | `#333333` |
| Logo | жёлтый маркер + бургунди текст | бургунди маркер + жёлтый текст |
| Theme icon | Moon (light-icon) | Sun (dark-icon) |

### Что НЕ меняется

- `.accent-block` — всегда `#3A032D` фон, белый текст (TrustBar, CTA, Footer, Pricing Pro)
- `--c-yellow` = `#FFE066` — кнопки CTA
- `highlight.svg` — всегда жёлтый
- Features SVG иллюстрации — используют `currentColor`, адаптируются автоматически

---

## 8. Иконки

### Theme Toggle (Header)

**Moon** (показывается в light mode):
```html
<svg class="light-icon w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
  <path d="M20.5 12.5c-0.3 4.2-3.8 7.8-8.2 7.8C7.4 20.3 3.5 16.6 3.5 11.8c0-3.8 2.5-7 6-8.2 0.3-0.1 0.5 0.2 0.3 0.5-1.2 2-1.5 4.5-0.5 6.8 1.2 2.8 3.8 4.5 6.8 4.3 0.5 0 1-0.1 1.5-0.2 1-0.3 1.8-0.7 2.6-1.2 0.3-0.2 0.5 0.2 0.3 0.7z"/>
</svg>
```

**Sun** (показывается в dark mode):
```html
<svg class="dark-icon hidden w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
  <path d="M12 3.5c0.2-0.8 0.1-1.5-0.1-1.8M12 20.5c-0.1 0.7 0.1 1.4 0.1 1.8M4.2 4.3c-0.5-0.6-1-0.9-1.3-1M19.8 19.7c0.4 0.5 0.9 0.9 1.2 1M1.8 12c-0.7-0.1-1.3 0.1-1.6 0.1M22.2 12c0.6 0.1 1.2-0.1 1.5-0.1M4.2 19.7c-0.6 0.5-0.9 1-1 1.3M19.8 4.3c0.5-0.5 0.9-1 1-1.3"/>
  <circle cx="12" cy="12" r="4.5" stroke-width="1.6"/>
</svg>
```

### TrustBar Checkmark

```html
<svg class="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
  <path d="M3 8.5l3.5 3.5 6.5-7"/>
</svg>
```
Цвет: `currentColor` (наследует `rgba(255,255,255,0.7)` от родителя).

### Sparkle (&#10022;)

Используется как текстовый символ:
- **Hero SVG** chat panel: `fill="var(--color-coral-500)"`, font-size 9
- **CTA section**: `color: var(--c-coral)`, `text-8xl opacity-20`, декоративный

### Features SVG — Spark icon

Кастомный 4-лучевой spark из path-элементов, `stroke="#FE5537"`:
```html
<path d="M332 60l3-7 3 7M329 63.5l7-3-7-3M338 63.5l-7-3 7-3" stroke="#FE5537" stroke-width="1.4" stroke-linecap="round"/>
```

### FAQ Expand/Collapse

Текстовый символ `+`, поворачивается на 45 градусов при открытии (`group-open:rotate-45`), превращаясь в x.

### Pricing Checkmarks

Текстовые символы:
- Включённая фича: `var(--c-coral)` для обычных тарифов, `var(--c-yellow)` для Pro
- Выключенная фича: `var(--c-text-4)` / `rgba(255,255,255,0.2)`

### Text Selection

```css
::selection { background: rgba(255,224,102, 0.5); color: inherit; }
```
Жёлтая подсветка выделения текста — как маркер.

---

## 9. Утилитарные классы

### `.accent-block`

```css
.accent-block { background-color: var(--c-accent); color: #FFFFFF; }
```

Используется: TrustBar, CTA card, Pricing Pro card, Footer.

### `.reveal` / `.reveal.visible` / `.reveal-delay-1`

Scroll-reveal анимация (см. раздел 6).

### Header scroll state

```css
.header-scrolled { background-color: color-mix(in srgb, var(--c-bg) 90%, transparent); }
.mobile-menu-dropdown { background-color: color-mix(in srgb, var(--c-bg) 95%, transparent); }
```

---

## 10. Breakpoints (Tailwind defaults)

| Prefix | Min-width | Используется |
|---|---|---|
| `sm` | 640px | Hero h1, Pricing grid 2col |
| `md` | 768px | Desktop nav показать, Footer grid 4col, Pricing Enterprise row |
| `lg` | 1024px | Hero grid 2col, Features grid 2col, Pricing grid 4col, увеличенные paddings |

Max-width контейнер: `max-w-7xl` (Header, Hero), `max-w-6xl` (Features, Reviews, CTA, Footer), `max-w-5xl` (Pricing), `max-w-3xl` (FAQ).
