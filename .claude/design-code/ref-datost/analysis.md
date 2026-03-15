# Datost.com Landing Page Analysis

## Tech Stack
- React SPA (client-side rendered into `<div id="root">`)
- Tailwind CSS (utility classes, Tailwind v3)
- Font: **Inter** (weights 300-800, loaded from Google Fonts)
- Hosting: Vercel (Vercel Analytics included)
- Auth: Clerk (`clerk-components` div)
- Analytics: PostHog
- Dark mode support via Tailwind `dark:` classes

## Color Scheme
- **Background**: `stone-50` (light beige, ~#f5f5f0) for light mode, `stone-950` for dark
- **Accent/CTA**: `datost-green` (custom Tailwind color, orange-red tone in practice ~#E85D2A based on screenshot)
- **Text**: `gray-900` primary, `gray-600` secondary
- **Borders**: `black/20` (20% opacity black)
- **Dark footer/CTA section**: `stone-950` (near black)

## Page Structure (top to bottom)

### 1. Navigation (fixed)
- Logo: "Datost | Slack-native AI Analyst" (left)
- "Book a Demo" button (orange/green accent bg, links to cal.com)
- Dark mode toggle
- "Sign In" link (to /auth/device)
- Fixed top, border-bottom, z-50

### 2. Hero Section
- **H1**: "Datost" (large, bold)
- **Subtitle**: "Slack-native AI data analyst for teams who need fast, trusted answers."
- **Badge**: "Backed by Y Combinator" (Y Combinator logo)
- **Description paragraph**: "Keep revenue, product, and operations teams aligned with one Slack-native analyst. Datost connects your data sources, business systems, and internal docs so teams can make decision-ready calls in-thread."
- **Slack input demo**: Shows `@datost which expansion accounts need exec attention today?` with typing cursor animation
- **Two CTAs**:
  - "Book a Demo" (solid accent bg)
  - "See How It Works" (outlined, links to #features)
- **Trust badges row**: SSO + SCIM | Audit Logs | Role-Based Access | Human-in-the-Loop
- **Background animation**: Full-screen `<canvas>` (fixed, z-0, pointer-events-none) showing an animated network/particle graph with orange dots and connecting lines. This is the main visual differentiator.
- **Layout**: Left text + right interactive Slack-like demo panel (shows channels, messages, Datost bot responses)
- 16 SVGs used for icons

### 3. Value Proposition Section
- **H2**: "Built for teams who need decisions in ~~weeks~~ minutes." (strikethrough "weeks", highlighted "minutes" in accent color)
- Four feature cards (H3 + description):
  - "Cross-functional alignment" -- "Leads and ICs work from the same answer thread directly in Slack."
  - "Brings teams together" -- "Bridges the gap between technical and non-technical teams..."
  - "Enterprise controls" -- "Role-based access, auditability, and centralized source governance."
  - "Trusted foundation" -- "Backed by Y Combinator for teams that need accountable AI answers."

### 4. Features Section (id="features")
Three feature showcases, alternating layout (text left/right, demo right/left):

#### 4a. "Anyone can ask questions and get answers everyone can see"
- Description: "Use @datost in any Slack thread or channel..."
- Right side: Interactive Slack-like demo UI showing conversation with Datost bot

#### 4b. "Generate shareable reports from a single Slack message"
- Description: "One message generates a complete document with charts and recommendations."
- Left side: Demo of report generation

#### 4c. "Create live dashboards from a single message"
- Description: "One message creates widgets, charts, and KPIs, all connected to live data..."
- Right side: Interactive dashboard demo with charts (bar charts, line charts, KPI cards)
  - Shows account health dashboard with widgets: Total Accounts Renewing, ARR at Risk, Critical Accounts
  - Churn Risk Score chart, Weekly Usage Trend chart
  - "Refresh All" and "Add Widget" buttons

### 5. Integrations / Data Sources Section
- **H2**: "Get full context from every source"
- **Subtitle**: "Datost connects to your databases, tools, and code so every answer draws from the complete picture."
- Four categories with specific integrations listed:
  - **Databases**: PostgreSQL, MySQL, BigQuery, Snowflake, Databricks, Firestore
  - **Log Connections**: Datadog, Sentry, PostHog
  - **Repositories**: Slack, GitHub
  - **Knowledge**: Coda
- Note: "Connect any tool via custom MCP servers"
- Each has an "Add" button with accent color

### 6. Bottom CTA Section (dark bg)
- **H2**: "Bring a Slack-native AI analyst to every team lead"
- **Description**: "Book a Demo to see how Datost helps your teams make faster decisions with trusted, governed answers."
- **CTA**: "Book a Demo" (accent bg button)

### 7. Footer (dark bg, continuation of section 6)
- Links: Features | Why Datost | Documentation | FAQ | Security | Privacy | Terms | Feedback
- Social icons (LinkedIn, X/Twitter)
- "© 2026 Datost"

## Animations & Interactions

### Canvas Particle Network (Hero)
- Full-screen `<canvas>` element, fixed position, covers entire viewport
- Renders animated network graph with orange/coral dots connected by lines
- Acts as ambient background throughout the page
- `pointer-events-none` so it doesn't interfere with clicks

### CSS Keyframe Animations
- `pulse` -- standard Tailwind pulse (used for loading states)
- `spin` -- rotation animation
- `border-pulse` -- custom pulsing border effect
- `row-scan` -- scanning/highlight animation for data rows in demos
- `float` -- gentle floating motion
- `cursor-blink` -- blinking text cursor in the Slack input demo

### Scroll-Based Visibility
- Sections below the fold render content only when scrolled into view (content is invisible until triggered)
- No IntersectionObserver detected in HTML -- likely using CSS `opacity` transitions triggered by scroll position via JS, or React state updates on scroll

### Interactive Demo Components
- Slack-like UI panels are interactive (channel switching, message threads)
- Dashboard widgets with charts (likely rendered via a charting library)
- Emoji reactions on messages

### Transitions
- `transition-colors` used extensively on interactive elements
- `transition-opacity` on CTA buttons (hover:opacity-90)
- `transition-all` on nav Book a Demo button
- Hover states: subtle background changes (`hover:bg-stone-950/[0.02]`)

## CTA Patterns
1. **Primary CTA**: "Book a Demo" -- accent background, white text, links to cal.com booking page. Appears 3 times (nav, hero, bottom section).
2. **Secondary CTA**: "See How It Works" -- outlined style, scrolls to #features section. Appears once in hero.
3. **Tertiary**: "Sign In" -- text-only style in nav.

## Design Notes
- Very clean, minimal aesthetic with warm beige/stone tones
- The particle network canvas background is the signature visual element
- Heavy use of product demos (Slack UI mockups, dashboards) instead of static screenshots
- Enterprise-focused trust signals (SSO, SCIM, Audit Logs, RBAC, YC badge)
- Single-page layout, no separate pages linked from nav
- All interactive demos appear to be built as React components, not images
