# MotionSites.ai prompt adaptation

Source: free prompt **“Sonu Studio — Morphing Bento Hero (full build brief)”** on [MotionSites.ai](https://motionsites.ai/design/bento-morph-studio), fetched 2026-12-26. Free template; used as layout and motion direction only. No code, assets, names, or copy from the template were copied.

## Why this prompt

- It is a single-screen, scroll/swipe-stepped **morphing bento hero** — an award-level format rather than a standard SaaS landing.
- Its palette (warm cream `#F1E9E1`, near-black `#141210`, apricot `#F4D4B4`, white pills) and mono typography are a deliberate departure from the previous dark-amber/serif theme.
- Its tile roster maps naturally onto the supplied studio stills and transparent film props.

## What we kept

- Cream page, near-black rounded card (`inset: max(6px, 8u)`, 46u radius), 1440×900 design frame with `--u`.
- Pill brand + circular icon links + pill Menu button with 2×2 dot glyph.
- “Studio” title, grid/clip geometry, 10-state bento layout table (S0–S10), tile morph transitions, typing caret text, footer copy + pill CTA, responsive phone transposition.
- Wheel/keyboard/touch stepping and reduced-motion handling (implemented in React with CSS transitions instead of the prompt's frame-by-frame engine).

## What we replaced with MoneyPrinter Studio content

| Prompt tile | Studio adaptation |
|---|---|
| Photo tiles | Generated studio soundstage & neo-noir movie stills (`studio-set.webp`, `night-courier.webp`) |
| Silhouette + cutout statement | `film-camera.webp` cutout + typed line “Every frame starts with one line” |
| Product object tiles | Transparent WebP film props: reel (`film-reel.webp`), ribbon (`film-strip.webp`), clapperboard (`clapperboard.webp`), Fresnel spotlight (`spotlight.webp`) |
| Particle wave | Canvas-drawn apricot particle ribbon |
| Photo portrait | Typographic “LOCAL-FIRST / BYOK” tile |
| Apricot copy cards | Product copy + pipeline arrow link + `6–8` scene stat |
| Nav / footer | Links to Storyboard Generator, Pipeline, Gallery, Settings |

All copy, layout tweaks, and assets remain original to MoneyPrinter Studio. The app shell below the landing keeps the same warm-ink/apricot system and Red Hat Mono display type.
