# Design — MoneyPrinter Studio

Visual and interaction design specification. Implemented in Phase 0 ([Phases.md](./Phases.md)); enforced by R6 ([Rules.md](./Rules.md)).

---

## 1. Design Direction

**Concept: "Quiet production tool."** The in-app UI is a focused, modern dark SaaS product — closer to Linear, Raycast, or the Vercel dashboard than an editorial film magazine. Content (storyboards, prompts, generated frames) leads; chrome stays calm, neutral, and systematic.

- One consistent component vocabulary: 1px-bordered cards, 8–10px control radii, compact rows, subtle state changes.
- Warm near-black canvas + apricot accent as the single brand signature.
- No film-strip/perforation motifs, no mono display headings, no giant editorial titles, no apricot-drenched cards, no white pill buttons, no glows or gradient text, no page-load choreography.
- The standalone landing page (`/`) keeps its own cream-frame marketing stage and design system (see [MotionSites_Prompt_Adaptation.md](./MotionSites_Prompt_Adaptation.md)).

## 2. Color System

Dark theme by default (the tool is used in long creative sessions). All colors are semantic tokens in `app/globals.css`; never hardcode hex in components (R6.8).

| Role | Token | Value | Usage |
|------|-------|-------|-------|
| Background | `--background` | `#0E0D0C` | App canvas, sidebar, inputs |
| Card | `--card` | `#151312` | Panels, cards, bubbles |
| Secondary | `--secondary` | `#1C1917` | Nested fills, neutral badges |
| Popover | `--popover` | `#1A1715` | Selects, dialogs, menus |
| Foreground | `--foreground` | `#F5F2EF` | Primary text |
| Muted text | `--muted-foreground` | `#A09890` | Secondary text, metadata, labels |
| Accent | `--primary` | `#F4D4B4` (apricot) | Primary buttons, active states, focus rings |
| Accent ink | `--primary-foreground` | `#3D1C06` | Text on apricot fills |
| Border | `--border` | `#28231F` | Hairline card/panel borders |
| Input | `--input` | `#332C27` | Control borders |
| Destructive | `--destructive` | `#D2553F` | Errors, destructive actions |
| Sidebar | `--sidebar` | `#0A0908` | Desktop sidebar surface |

Supporting semantic tints (status only, never decorative): `--pastel-green*`, `--pastel-red*`, `--pastel-blue*`, `--pastel-yellow*` (tinted surface + readable foreground for success/error/info/warning badges and alerts).

Rules:
- No purple/violet. No gradient text, radial washes, or glow effects.
- Apricot is reserved for the primary action, active state, and focus ring — at most one dominant apricot element per view.
- Status tones appear only in badges, alerts, and progress states.
- If a token background is overridden, its paired foreground token must be set with it.

### Brand Mark
- **Primary mark:** geometric film-strip **M** monogram — dark ink on an apricot rounded-square tile (`public/brand/mark.png`, filled viewBox for app icons). Used in the sidebar/mobile brand lockup alongside the `MONEYPRINTER.` wordmark.
- **Cream lockup:** reversed mark on a near-black tile with ink wordmark and `STUDIO / BYOK` caption — used for the Open Graph card (`app/opengraph-image.png`) and available at `public/brand/logo-lockup.png` for light surfaces only.
- **App icons:** `app/icon.png` (512), `app/apple-icon.png` (180), `app/favicon.ico` (multi-size), and `app/opengraph-image.png` (1200×630). Source generations remain in `images-generated/`.

## 3. Typography (2 families)

| Role | Font | Usage |
|------|------|-------|
| UI/body | **Geist** | All headings, body copy, labels, buttons, navigation |
| Technical | **Red Hat Mono** | Model IDs, prompt/code blocks, scene indices, counts, keyboard hints |

- Page title: `text-2xl font-semibold tracking-tight`; section title: `text-base`–`text-lg font-semibold tracking-tight`; body: `text-sm leading-relaxed`; labels: `text-[13px] font-medium`; metadata: `text-xs`/`text-[11px] text-muted-foreground`.
- No mono display headings, no ALL-CAPS tracked eyebrows, no numbered "01 —" kickers.
- Mono is limited to true technical content (`font-mono text-[11px]`/`text-xs`), sentence case where sensible.
- Prompts render in mono at 12–13px inside scrollable, copyable blocks.
- Titles wrapped in `text-balance`; long prose in `text-pretty`.

## 4. Layout System

Mobile-first; flexbox-first (grid only for card grids and bento sections).

### App Shell
- **All app screens:** full-bleed shell (`components/app-shell.tsx`). Desktop shows a fixed 248px sidebar beside a independently scrolling main column; the landing page (`/`) keeps the cream frame + rounded near-black stage.
- **Sidebar:** near-black surface (`--sidebar`), brand mark + "MONEYPRINTER." wordmark in a 56px header, quiet section labels (`Workspace`, `Agents`), 36px nav rows (`rounded-lg`) with 17px Phosphor icons, subtle active fill and apricot icon tint. Collapsible between 248px and a 64px icon rail with animated width and label transitions; collapsed shows only the logo, and hovering or focusing the logo reveals the expand toggle.
- **Tablet & mobile (<768px):** sticky 56px top bar with menu button + brand; opening the menu shows a left overlay drawer with the same navigation, ESC/backdrop close, focus handling.
- **Page frame:** `PageShell` (`components/page-header.tsx`) centers content at `max-w-6xl` with `px-4 / sm:px-6 / lg:px-8` and `py-6 / sm:py-8`. `PageHeader` pairs a title + muted description with right-aligned actions.

### Card Surfaces
- **One border per surface.** Every card, panel, gate, and banner is a single-layer `rounded-xl border border-border bg-card` surface. Never wrap a bordered panel inside another bordered, padded rounded frame. Inside a bordered card, use borderless subtle fills (`bg-background/40`, `bg-secondary`, `bg-white/[0.04]`), background contrast, or hairline dividers for sub-sections.
- Controls (buttons, inputs, selects, switches, badges) keep their own single border.
- Radius scale: controls `rounded-lg`, cards/panels `rounded-xl`, badges/chips `rounded-md`, bubbles `rounded-2xl` (user) or `rounded-xl`.

### Key Screens

**Landing (`/`)**
- Full-viewport interactive morphing-bento showcase on the cream frame — ten layouts stepped by scroll, swipe, arrow keys or progress dots, using the studio stills and transparent film props. See [MotionSites_Prompt_Adaptation.md](./MotionSites_Prompt_Adaptation.md).

**Agent Chat (`/agents/[agentId]`)**
- Compact 56px header: icon tile + agent name. Chat column with empty state: headline, description, then three numbered items in large circles (no card). User messages as right-aligned secondary bubbles; assistant responses full-width with a quiet agent row and copy action. Composer is a single bordered surface with inline send/stop icon button and a plain provider status line. Session rail sits on the right (desktop) or collapses at the top (mobile), and is hidden when no provider is configured.

**Pipeline (`/pipeline`)**
- Page header with Reset action. Sticky compact stage rail appears once a run starts, with status badge and scene progress. Idle state is a single-column flow: storyboard input card + unboxed numbered "What happens next" list (five large numbered circles with short stage details); no side-by-side overview box and no confirmation-mode badge (the toggle lives in Settings). Extracting shows a scene skeleton grid. Scene grid uses 9:16 cards with status badges (no perforations). Gate bars and output blocks are plain bordered cards with icon tiles and secondary actions.

**Settings (`/settings`)**
- Page header; sticky segmented section nav (Providers / Agents / References / Pipeline). Four sections with compact vertical rhythm: provider cards, agent routing + instructions cards, reference image grid, pipeline behavior toggles.

**Gallery (`/gallery`)**
- Page header with count + "Download all" action; responsive 2–5 column 9:16 cards; loading skeleton; empty state card with two clear actions; detail dialog with prompt block and download/delete actions.

### Spacing
- Tailwind scale only; section padding `p-4 sm:p-5`; card padding `p-4 sm:p-5`; page section gaps 6–8, settings sections 12–16; gaps via `gap-*` (never `space-*`, never mixed margin+gap).
- Tap targets ≥ 40px on mobile (buttons `h-10` where they are primary mobile actions, inputs `h-9`–`h-11`).

## 5. Components (shadcn/radix base)

| Component | Usage |
|-----------|-------|
| Button | Primary = apricot solid (dark ink); secondary = dark filled; outline = bordered; ghost; destructive. `h-9` default, `h-8` sm, `h-10` lg, icon sizes 7–10. Active scale `0.98`, 150ms transitions. |
| Select | Model/provider pickers (36px trigger, `rounded-lg` popover) |
| Dialog | Gallery detail, delete confirmations, provider forms |
| Badge | `rounded-md`, 11px: neutral, accent, success, error, info; pulsing dot only while active |
| Input / Textarea | `rounded-lg`, dark fill, apricot focus ring at 20% |
| Switch | Auto/Manual mode, continuity, pipeline toggles |
| Tabs / segmented nav | Settings sections |
| Skeleton | Loading chats, gallery, pipeline |
| Tooltip | Icon-only controls, truncated labels |
| Sonner/Toast | Save confirmations, pipeline events, errors |

Icons: **@phosphor-icons/react** exclusively, 14–18px; regular weight for nav/inline, bold/fill for active or status glyphs. Never emojis as icons.

## 6. Motion

Minimal and state-driven (150–250ms, `ease-ui`; panels/drawers 200ms, `ease-drawer`):
- Streaming text: native token flow (no artificial typewriter effects).
- Generating state: spinner or subtle pulsing dot on badge/status + simple skeleton pulse over the 9:16 placeholder.
- Scene advance: newly active card scrolls into view.
- Control feedback: 150ms color/border/background transitions; `active:scale-[0.98]` on buttons; subtle card border brighten on hover; pointer cursor on every interactive control.
- Sidebar: animated width + label/heading collapse (200ms, `ease-drawer`); collapsed expand toggle fades/slides in on hover or keyboard focus. Mobile navigation drawer slides with `ease-drawer`; chat session list expands smoothly on mobile.
- Disclosures and overlays: dialogs, dropdowns, selects and tooltips fade/zoom from their origin; empty-state numbered items settle in with a short stagger; route changes use a 150ms opacity-only fade.
- Settings section nav tracks the active section and smooth-scrolls between anchors (instant under reduced motion).
- No parallax, no scroll-jacking, no decorative page-load animations. Respect `prefers-reduced-motion` (movement disabled, color/opacity kept). Disabled controls show a not-allowed cursor.

## 7. States & Feedback

- **Empty states:** every list (chats, providers, runs, gallery) has an explanatory empty state with 1–2 clear actions (e.g., "No providers connected" → Add provider).
- **Errors:** inline, actionable, human-readable (R5.6) in pastel-red tinted blocks/cards. Pipeline failures show on the failed scene card with Retry.
- **Confirmation:** all destructive actions use a Dialog with explicit consequence text.
- **Progress:** any operation > 1s shows visible progress or a skeleton; nothing dead-ends (R6.6).

## 8. Accessibility

- WCAG AA contrast on all token pairs (apricot on dark passes for large text/buttons with dark foreground text on apricot fills).
- Full keyboard support: chat composer, delegation menu, pipeline controls, dialogs (focus-trapped), mobile drawer (Escape closes and restores focus).
- ARIA: live region for streaming responses and pipeline status changes; labeled icon buttons; `sr-only` text where icons stand alone.
- Images: generated images get alt text `Scene {n}: {scene title}`; decorative icons are `aria-hidden`.
- Visible focus rings (apricot, 2px ring with offset) on all interactive elements.

## 9. Metadata & Branding

- App name: **MoneyPrinter Studio**. Wordmark set in Geist, weight 600.
- `layout.tsx` metadata: title template `%s — MoneyPrinter Studio`; description reflecting the storyboard-to-video pipeline; `theme-color` `#0E0D0C`.
- `<html className="bg-background">` set in the root layout.
- Favicon/logo: minimal filmstrip-frame glyph, apricot on near-black (generated asset, no placeholders).
- Landing visual assets: the landing is an interactive morphing-bento hero (see [MotionSites_Prompt_Adaptation.md](./MotionSites_Prompt_Adaptation.md)) using the supplied studio stills and transparent props; optional regeneration prompts live in [Asset_Generation_Prompts.md](./Asset_Generation_Prompts.md).
