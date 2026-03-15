# Claude UI Design System Reference

## Screenshots Captured

| File | Source | Status |
|------|--------|--------|
| `docs-home.png` | platform.claude.com/docs/en/home | OK |
| `chat-main.png` | claude.ai | Cloudflare blocked |
| `chat-new.png` | claude.ai/new | Cloudflare blocked |
| `anthropic-claude.png` | anthropic.com/claude (redirects to claude.com/product/overview) | OK |
| `docs-anthropic.png` | docs.anthropic.com (redirects to platform.claude.com/docs) | OK (same as docs-home) |

## Fonts

- **Primary/Secondary font**: `var(--_typography---font--secondary-family)` -- visually appears to be a clean sans-serif, likely **Styrene** or a custom Anthropic sans-serif (the marketing site uses a slightly humanist geometric sans)
- **Monospace**: `var(--_typography---font--mono-family)` -- used in code blocks
- **Docs site**: Uses a clean sans-serif for body, slightly heavier weight for headings. The nav and body text appear to be the same family at different weights.
- **Marketing site (claude.com/product/overview)**: Large display headings use a serif or semi-serif typeface ("Meet your thinking partner" heading) -- likely **Copernicus** or a custom serif. Body text uses sans-serif.

## Color Palette

### Theme tokens (from claude.com CSS)
- Background: `--_theme---background-primary`, `-secondary`, `-tertiary`
- Foreground: `--_theme---foreground-primary`, `-secondary`, `-tertiary`
- Border: `--_theme---border-primary`, `-secondary`, `-tertiary`
- Heroes accent: `#C46849` (warm terracotta/rust)
- Error text: `#df6666`

### Observed colors
- **Primary background**: White / very light warm gray (#FAFAF8 or similar)
- **Secondary background**: Light warm beige/cream (visible in marketing page sections)
- **Text primary**: Near-black (#1a1a1a or similar dark)
- **Text secondary**: Medium gray
- **Accent**: Warm terracotta/rust (#C46849) -- used for highlights and the Claude sparkle icon
- **Dark sections**: Dark charcoal/near-black backgrounds with light text (marketing page)
- **Button primary**: Dark background with light text
- **Code blocks**: Light purple/lavender tinted background

## Icon Style

- **Claude logo/sparkle**: Organic, asterisk-like symbol with slightly irregular "hand-drawn" feel -- warm orange/terracotta color
- **Docs icons**: Simple line icons, geometric, thin stroke weight. Globe icon for integrations. Code bracket icon `</>` for API.
- **Marketing page**: Hand-drawn/sketch style illustrations (pencil-sketch aesthetic for hero illustrations -- hands, abstract shapes). Very distinctive organic feel.
- **Navigation**: Minimal, no-fill icons

## Spacing Patterns

- Token-based spacing system:
  - `--_spacing---space--0-25rem` (4px)
  - `--_spacing---space--0-5rem` (8px)
  - `--_spacing---space--1-5rem` (24px)
  - `--_spacing---section-space--large` (large section gaps)
- **Docs page**: Generous whitespace. Left sidebar ~240px. Content max-width ~800px. Section spacing ~48-64px between major sections.
- **Marketing page**: Very generous vertical spacing between sections (80-120px+). Content centered, max-width constrained.

## Border Radius

- `var(--radius--large)` -- token-based
- **Observed**: Cards and containers use moderate border radius (~8-12px). Buttons appear to have ~6-8px radius. Pill-shaped tags/badges use full rounding.
- **Input fields**: Rounded, ~8px radius
- **Code blocks**: ~8-12px radius

## Shadow Patterns

- **Minimal shadow usage** overall -- Claude's design is notably flat
- Cards on docs page: Very subtle or no box-shadow, relying on border and background color differentiation
- Marketing page: Some sections use subtle elevation but primarily flat design
- Buttons: No visible drop shadows

## Typography Scale

- **Marketing hero**: Very large display text (~48-72px), serif font for "Meet your thinking partner"
- **Section headings**: ~24-32px, sans-serif, medium/semibold weight
- **Body text**: ~14-16px, regular weight, generous line-height (~1.6)
- **Caption/small**: `--_typography---font-size--caption`
- **Body-3**: `--_typography---font-size--body-3`
- **Docs H1**: ~28-32px, sans-serif, bold
- **Docs body**: ~15-16px, comfortable reading line-height
- **Navigation text**: ~14px, medium weight
- **Labels/tags**: ~12-13px, uppercase tracking on section labels (e.g., "DEVELOPER JOURNEY", "MODELS")

## Chat UI Patterns (from Cloudflare-blocked pages -- based on known Claude UI)

- **Not captured** due to Cloudflare. The claude.ai pages require authentication/JS verification that headless browsers cannot pass.

## Distinctive UI Elements

1. **Warm, organic aesthetic**: Unlike typical tech-cold UIs, Claude uses warm beige/cream backgrounds, terracotta accents, and hand-drawn illustrations
2. **Section labels**: Small uppercase text with letter-spacing above section headings (e.g., "DEVELOPER JOURNEY", "MODELS", "RESOURCES")
3. **Card grid layout**: Docs home uses a grid of rounded-corner cards with icons for navigation
4. **Pill tags**: Rounded pill buttons for quick actions (e.g., "Quickstart", "Get API key", "API reference")
5. **Sidebar navigation**: Clean left sidebar with collapsible sections, no icons in nav items
6. **Code snippet in hero**: Docs home features a small code preview with syntax highlighting
7. **Model family cards**: Three-column layout for model comparison (Opus, Sonnet, Haiku) with brief descriptions
8. **Footer**: Multi-column link footer with logo, social icons, and organized link categories

## Animation

- `--nav--dropdown-duration: 300ms`
- `--nav--dropdown-open-duration: 600ms`
- `--ease-expo-out: cubic-bezier(0.16, 1, 0.3, 1)` -- smooth, decelerating easing
