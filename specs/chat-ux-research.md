# Исследование UX чат-интерфейса для Clause

> Дата: 2026-03-16
> Статус: Research complete

---

## 1. UX чата — лучшие практики AI-ассистентов

### Текущий ландшафт

**ChatGPT**: минималистичный интерфейс, сворачиваемый sidebar слева с историей, основной фокус на диалоге. Выбор режимов (Auto/Fast/Thinking) прямо в UI.

**Claude**: два столбца — sidebar с проектами/чатами слева, чат справа. Чёрный текст на белом фоне, фиолетовые акценты. Утилитарный дизайн — контент важнее декора.

**Perplexity**: фокус на источниках и follow-up вопросах. Engagement удвоился после введения suggested follow-ups.

### Bubble vs Flat messages

- **Bubble** (пузыри): хорошо для p2p-чатов, визуально разделяют участников. Синие пузыри повышают доверие к тексту на 90% лучше читаемость с тёмным фоном + белый текст.
- **Flat / Cards**: AI-ответы лучше показывать как карточки/блоки, а не пузыри. Это позволяет вмещать структурированный контент (таблицы, списки, код). ChatGPT и Claude используют именно flat-подход для AI-ответов.

**Текущее состояние Clause**: user-сообщения в `message__bubble-user` (пузырь), AI-ответы в `message__ai` (flat с иконкой ✦). Это правильный подход.

### Аватары

ChatGPT/Claude не используют аватары в основном чате — только метку "You" / имя AI. Для узкой панели 350px аватары — пустая трата места.

### Рекомендации для Clause

| Что | Рекомендация | Приоритет |
|-----|-------------|-----------|
| Стиль сообщений | User = компактный пузырь справа, AI = flat блок на всю ширину | **MUST** (уже есть) |
| Аватары | Не нужны. Иконка ✦ для AI достаточна | **MUST** (уже есть) |
| Timestamps | Не показывать в основном виде, опционально по hover/tap | NICE-TO-HAVE |
| Sticky header | Показывать имя документа вверху чата | **SHOULD** |
| Группировка | Не группировать — линейный поток диалога | MUST |

---

## 2. Стриминг и анимация текста

### Best practices

- **Скорость**: 5ms на символ (~200 chars/sec) — читаемо и не медленно. Vercel AI SDK v5 рекомендует smooth streaming с буферизацией.
- **Typewriter vs мгновенный**: ChatGPT использует посимвольный стриминг от API, Claude — аналогично. Typewriter-эффект создаёт ощущение "думания" и повышает воспринимаемое качество.
- **Skeleton/shimmer**: Показывать индикатор ожидания до первого токена. После первого токена — переключаться на стриминг текста.

### Auto-scroll

Паттерн: отслеживать `scrollTop + clientHeight < scrollHeight - threshold`. Если пользователь скроллнул вверх — НЕ скроллить автоматически. Показать кнопку "Вниз".

**Текущее состояние Clause**: уже реализовано в `MessageList.tsx` — `userScrolledUp` state + кнопка `scroll-to-bottom`. Typewriter-буфер в `useChat.ts` (25ms tick, 1 word per tick).

### Рекомендации

| Что | Рекомендация | Приоритет |
|-----|-------------|-----------|
| Typewriter | Уже есть, работает через буфер в useChat. Скорость адекватная | **MUST** (есть) |
| Thinking indicator | Уже есть `ThinkingIndicator` с `toolStatus` | **MUST** (есть) |
| Auto-scroll | Уже реализован корректно | **MUST** (есть) |
| Smooth fade-in слов | Добавить CSS fade для новых слов (`.streaming-word-new`) | SHOULD |
| Scroll-to-bottom кнопка | Есть, но стоит добавить badge "N новых" | NICE-TO-HAVE |

---

## 3. Markdown рендеринг в чате

### Проблема

При стриминге markdown перерендеривается на каждый новый токен. Для длинных чатов это экспоненциально ухудшает производительность.

### Решения

1. **Мемоизация**: кешировать распарсенные блоки markdown (Vercel AI SDK cookbook рекомендует). Завершённые параграфы не парсить заново.
2. **Streamdown.ai**: специализированная React-библиотека для стримингового markdown — обрабатывает незавершённый синтаксис, автоматически закрывает теги, плавно переходит от неполного к полному состоянию.
3. **react-markdown + remarkGfm**: текущее решение в Clause. Работает, но не оптимизировано для стриминга.

### Текущее состояние Clause

Сейчас во время стриминга используется `StreamingText` (plain text с word-splitting), а после окончания — `Markdown` с `remarkGfm`. Это значит markdown форматирование НЕ ВИДНО во время стриминга — только после завершения. Это заметный UX-минус.

### Рекомендации

| Что | Рекомендация | Приоритет |
|-----|-------------|-----------|
| Markdown во время стриминга | Переключиться на Streamdown или мемоизированный react-markdown | **MUST** |
| Code blocks | Добавить кнопку Copy на code blocks (через custom renderer) | SHOULD |
| Таблицы | remarkGfm уже поддерживает, убедиться в стилях для 350px | SHOULD |
| Юридические ссылки | Парсить ссылки вида "ст. 123 ГК РФ" в интерактивные элементы | NICE-TO-HAVE |
| Rate-limit рендера | Throttle обновлений markdown (не чаще 60fps) | SHOULD |

---

## 4. История чатов и навигация

### Индустриальный стандарт

- **ChatGPT**: сворачиваемый sidebar слева, чаты сгруппированы по дате (Today, Yesterday, Previous 7 days, Previous 30 days).
- **Claude**: sidebar с Projects + чатами, также группировка по дате.
- **Auto-title**: ChatGPT генерирует заголовок чата из первого обмена сообщениями через отдельный LLM-вызов.

### Специфика Word Add-in (350px)

При ширине 350px полноценный sidebar невозможен. Варианты:
1. **Overlay sidebar** — выезжает поверх чата по кнопке (как мобильное меню)
2. **Отдельная вкладка** "История" в нижней навигации
3. **Dropdown** с последними чатами в header

### Текущее состояние Clause

Сейчас один чат на документ, хранится в localStorage по ключу `storageKey`. Нет UI для множественных чатов, нет истории, нет auto-title.

### Рекомендации

| Что | Рекомендация | Приоритет |
|-----|-------------|-----------|
| Множественные чаты | Хранить в БД (не localStorage), связывать с пользователем | **MUST** |
| Навигация по чатам | Overlay panel по кнопке в header (add-in) / sidebar (web) | **SHOULD** |
| Auto-title | Генерировать заголовок через LLM после первого обмена | **SHOULD** |
| Группировка по дате | "Сегодня", "Вчера", "На прошлой неделе", "Ранее" | SHOULD |
| Поиск по истории | Full-text search по сообщениям | NICE-TO-HAVE |
| Новый чат | Кнопка "+" в header для нового чата | **MUST** |
| Удаление чатов | Swipe или кнопка в списке | SHOULD |

---

## 5. Suggested Prompts / Quick Actions

### Best practices

- **Empty state**: Perplexity и Gemini показывают 3-4 карточки с примерами действий. Это критически важно — новые пользователи не знают, что AI умеет.
- **Follow-up suggestions**: Perplexity показывает suggested follow-ups после каждого ответа. CEO Perplexity: engagement удвоился.
- **Контекстные**: подсказки зависят от загруженного документа.

### Текущее состояние Clause

`SuggestedPrompts` компонент есть, принимает `suggestions` из SSE-стрима (бэкенд генерирует). Follow-up suggestions после ответа — реализовано. Empty state suggestions — нужно проверить.

### Рекомендации

| Что | Рекомендация | Приоритет |
|-----|-------------|-----------|
| Empty state prompts | 3-4 кнопки: "Проверь риски", "Объясни простым языком", "Найди проблемы", "Резюмируй документ" | **MUST** |
| Follow-up suggestions | Уже есть через SSE, продолжать | **MUST** (есть) |
| Контекстные по документу | Если doc загружен — показывать релевантные действия; если нет — общие юридические вопросы | **SHOULD** |
| Quick actions toolbar | Постоянные кнопки "Риски" / "Резюме" над composer | NICE-TO-HAVE |

---

## 6. Feedback на ответы

### Индустриальный стандарт

- **ChatGPT**: под каждым ответом — Copy, Thumbs Up, Thumbs Down, Regenerate. При thumbs down — модалка с причиной.
- **Claude**: Copy + Retry. Минималистично.
- **Microsoft Copilot Studio**: thumbs up/down + диалог для комментария при negative feedback.

### Текущее состояние Clause

Только кнопка Copy. Нет feedback, нет regenerate.

### Рекомендации

| Что | Рекомендация | Приоритет |
|-----|-------------|-----------|
| Copy ответа | Уже есть | **MUST** (есть) |
| Thumbs up/down | Добавить под каждым ответом. Хранить в БД для аналитики | **SHOULD** |
| Детальный feedback при 👎 | Модалка: "Неточно", "Не помогло", "Другое" + текстовое поле | SHOULD |
| Regenerate | Кнопка "Повторить" — пересоздать ответ | SHOULD |
| Toolbar layout | Слева: Copy, Regenerate. Справа: 👍👎 | SHOULD |

---

## 7. Input / Composer

### Best practices

- **Auto-resize textarea**: растёт до maxRows, потом скроллится внутри. Всегда задавать maxRows.
- **Enter = отправить, Shift+Enter = новая строка**: де-факто стандарт.
- **Stop button**: заменяет Send во время генерации.
- **Disabled state**: серая кнопка когда пустой input.

### Текущее состояние Clause

Composer уже реализован хорошо: auto-resize (max 120px), Enter/Shift+Enter, Stop button, disabled state. Placeholder меняется в зависимости от контекста.

### Рекомендации

| Что | Рекомендация | Приоритет |
|-----|-------------|-----------|
| Auto-resize | Есть, max 120px — ОК для 350px панели | **MUST** (есть) |
| Enter/Shift+Enter | Есть | **MUST** (есть) |
| Stop generation | Есть | **MUST** (есть) |
| Attachment button | Кнопка загрузки .docx в composer (альтернатива drag-and-drop) | SHOULD |
| Character limit | Показывать при приближении к лимиту (например, >3000 символов) | NICE-TO-HAVE |
| Voice input | Не нужен для юристов — работают с текстом | NICE-TO-HAVE |
| Focus after send | Auto-focus textarea после отправки сообщения | **SHOULD** |

---

## 8. Мобильная адаптация

### Best practices

- Скрываемый sidebar, большие tap-targets (min 44px).
- Swipe-действия для сообщений (copy, delete).
- Composer прижат к низу, учитывать виртуальную клавиатуру.

### Рекомендации

| Что | Рекомендация | Приоритет |
|-----|-------------|-----------|
| Responsive layout | Один столбец на мобильных, sidebar как overlay | SHOULD |
| Tap targets | Минимум 44x44px для всех интерактивных элементов | SHOULD |
| Swipe to copy | Long press → контекстное меню | NICE-TO-HAVE |
| Keyboard handling | `visualViewport` API для корректной работы с виртуальной клавиатурой | SHOULD |

---

## 9. Accessibility

### Best practices

- **ARIA live regions**: `role="log"` на контейнере сообщений, `aria-live="polite"` для новых сообщений.
- **Screen readers**: без `aria-live` screen readers не озвучивают новые сообщения автоматически.
- **Keyboard navigation**: Tab между сообщениями, Enter для действий.
- **Focus management**: после отправки сообщения — focus на последний ответ или обратно на textarea.

### Текущее состояние Clause

Базовые `aria-label` на кнопках есть. Нет `role="log"`, нет `aria-live`.

### Рекомендации

| Что | Рекомендация | Приоритет |
|-----|-------------|-----------|
| `role="log"` на message-list | Добавить для screen readers | **SHOULD** |
| `aria-live="polite"` | На контейнер новых сообщений | **SHOULD** |
| Keyboard navigation | Tab по сообщениям, Enter на кнопках действий | SHOULD |
| Focus after send | Вернуть focus на textarea | **SHOULD** |
| Skip to latest | Keyboard shortcut для перехода к последнему сообщению | NICE-TO-HAVE |

---

## 10. Хранение и синхронизация

### Best practices

- **Optimistic UI**: показывать user-сообщение мгновенно, не ждать ответа сервера. Это стандарт.
- **Server-side storage**: чаты хранить в БД, не только в localStorage. localStorage — кеш для быстрого старта.
- **Pagination**: для длинных чатов — виртуальный скроллинг или lazy loading старых сообщений.

### Текущее состояние Clause

localStorage с лимитом 50 сообщений. sessionId на сервере. Optimistic UI для user-сообщений — есть.

### Рекомендации

| Что | Рекомендация | Приоритет |
|-----|-------------|-----------|
| Server-side storage | Сохранять все сообщения в PostgreSQL | **MUST** |
| localStorage как кеш | Оставить для instant load, но source of truth — сервер | **SHOULD** |
| Pagination | Загружать последние N сообщений, подгружать старые по scroll up | SHOULD |
| Offline support | Не нужен — AI требует интернет | NICE-TO-HAVE |
| Синхронизация устройств | Автоматическая через серверное хранение | **SHOULD** |
| Virtual scrolling | Для чатов >100 сообщений — react-window или TanStack Virtual | NICE-TO-HAVE |

---

## 11. Специфика юридического AI-ассистента

### Проблемы отрасли

- Stanford research: legal AI галлюцинирует цитаты до 88% случаев.
- OpenAI тесты (2025): o3 галлюцинирует 33%, o4-mini — 48%.
- Юристы ОБЯЗАНЫ верифицировать все цитаты (Model Rules of Professional Conduct).

### Best practices юридических AI-инструментов

- **LexisNexis Protege**: каждый ответ привязан к авторитетным источникам, функция "Exact Quote" для точных цитат.
- **LawDroid CiteCheck**: отдельный инструмент для проверки AI-цитат на галлюцинации.
- **Clio AI**: чеклист для юристов по верификации AI-контента.

### Рекомендации

| Что | Рекомендация | Приоритет |
|-----|-------------|-----------|
| Disclaimer | Постоянный текст "AI может допускать ошибки. Проверяйте информацию" | **MUST** |
| Источники в ответах | Бэкенд должен возвращать ссылки на статьи закона; UI — рендерить как inline-ссылки | **MUST** |
| Confidence level | НЕ показывать числовой % уверенности — создаёт ложное чувство точности. Вместо этого — текстовые маркеры типа "Рекомендую перепроверить" | SHOULD |
| Экспорт в документ | Кнопка "Вставить в документ" — вставляет ответ в текущий Word-документ через Office.js | **MUST** |
| Ссылки на законы | Парсить "ст. 123 ГК РФ" → ссылка на КонсультантПлюс / Гарант | SHOULD |
| Цитирование источника документа | При ответе на вопрос по документу — указывать конкретные абзацы/страницы | **SHOULD** |

---

## Сводная таблица приоритетов

### MUST (блокеры для нормального продукта)

1. Markdown рендеринг во время стриминга (сейчас только plain text)
2. Серверное хранение чатов в PostgreSQL
3. Empty state с suggested prompts
4. Disclaimer "AI может ошибаться"
5. Кнопка "Новый чат"
6. Источники/ссылки в ответах AI
7. Экспорт ответа в Word-документ

### SHOULD (важно, но не блокер)

1. Навигация по истории чатов (overlay panel)
2. Auto-title чатов через LLM
3. Thumbs up/down feedback
4. Regenerate ответа
5. ARIA accessibility (`role="log"`, `aria-live`)
6. Focus management после отправки
7. Sticky header с именем документа
8. Attachment button в composer
9. Ссылки на статьи законов (КонсультантПлюс)

### NICE-TO-HAVE (улучшения)

1. Поиск по истории чатов
2. Virtual scrolling для длинных чатов
3. Character limit indicator
4. Badge "N новых сообщений" на scroll-to-bottom
5. Swipe actions на мобильных
6. Quick actions toolbar
7. Voice input

---

## Источники

- [IntuitionLabs — Comparing Conversational AI UIs 2025](https://intuitionlabs.ai/articles/conversational-ai-ui-comparison-2025)
- [GroovyWeb — UI/UX Design Trends for AI-First Apps 2026](https://www.groovyweb.co/blog/ui-ux-design-trends-ai-apps-2026)
- [MultitaskAI — Chat UI Design Trends 2025](https://multitaskai.com/blog/chat-ui-design/)
- [Upstash — Smooth Text Streaming in AI SDK v5](https://upstash.com/blog/smooth-streaming)
- [Streamdown.ai — Streaming Markdown for React](https://streamdown.ai/docs)
- [AI SDK Cookbook — Markdown Chatbot with Memoization](https://ai-sdk.dev/cookbook/next/markdown-chatbot-with-memoization)
- [ShapeOfAI — UX Patterns for AI Design](https://www.shapeof.ai/)
- [Groto — AI Chatbot UX 2026 Best Practices](https://www.letsgroto.com/blog/ux-best-practices-for-ai-chatbots)
- [Winder.AI — User Feedback in LLM Applications](https://winder.ai/user-feedback-llm-powered-applications/)
- [PatternFly — Chatbot Conversation History](https://www.patternfly.org/patternfly-ai/chatbot/chatbot-conversation-history/)
- [Jakob Nielsen — Prompt Augmentation UX Patterns](https://jakobnielsenphd.substack.com/p/prompt-augmentation)
- [NN/G — New Users Need Support with Gen-AI Tools](https://www.nngroup.com/articles/new-AI-users-onboarding/)
- [Orange A11y — Chatbot Accessibility Best Practices](https://a11y-guidelines.orange.com/en/articles/chatbot/)
- [MDN — ARIA Live Regions](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions)
- [NCSC — Legal Practitioner's Guide to AI Hallucinations](https://www.ncsc.org/resources-courts/legal-practitioners-guide-ai-hallucinations)
- [Hashnode — Intuitive Scrolling for Chatbot Streaming](https://tuffstuff9.hashnode.dev/intuitive-scrolling-for-chatbot-message-streaming)
- [GAIA UI — Composer Component](https://ui.heygaia.io/docs/components/composer)
- [BricxLabs — 16 Chat UI Design Patterns 2025](https://bricxlabs.com/blogs/message-screen-ui-deisgn)
- [Cloudscape — Generative AI Chat Pattern](https://cloudscape.design/patterns/genai/generative-AI-chat/)
