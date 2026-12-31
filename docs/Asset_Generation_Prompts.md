# MoneyPrinter Studio — Asset Generation Prompt Pack

Copy-paste prompts for generating the hero imagery and **floating (transparent) props** used on the landing page. Every asset slot is wired in the UI: dropping files at the exact paths below automatically replaces the built-in SVG/CSS fallback. The supplied renders have been optimized into `public/assets/`; regenerate any slot using the prompts below whenever you want a new take.

---

## 1. Art direction (read once, apply to every prompt)

**Look:** premium cinematic film studio at night — warm tungsten amber practical light (`#E8B64C`), deep desaturated teal-black shadows (`#0B0B0A`), off-white highlights (`#F4F2ED`), subtle volumetric haze, fine 35mm grain, matte textures, no gloss-plastic look.

**Do not include anywhere:** text, captions, numbers, watermarks, signatures, logos, brand marks, recognizable faces, copyrighted characters, UI screenshots, borders, frames, or checkerboard backgrounds.

**Flying assets (transparent PNGs):**

- Output **PNG with a real alpha channel (RGBA)** — not a JPG, not a PNG with a baked black/white background.
- One isolated object per file, centered, three-quarter view, floating with no stand, floor, table, wall, or ground shadow plane. The UI adds its own soft drop shadow.
- Leave ~6% transparent padding around the object. **Corners must be fully transparent.**
- Recommended canvas: 1024–2048 px on the long edge. Keep crisp antialiased edges with no white fringe/halo.
- Consistent lighting across the set: warm amber key from upper-left, cool desaturated rim from the right.

**Scene stills (full-bleed photography):**

- Photorealistic, professional, moody. Low-key night cinematography, shallow depth of field, subtle anamorphic flare, 35mm film grain, rich negative space, no text.
- Use the aspect ratio and filename listed per asset.

**Shared style suffix (append to every prompt):**

> cinematic low-key studio lighting, warm tungsten amber key light from upper left, cool desaturated teal rim light from the right, deep near-black background tones, subtle atmospheric haze, matte finish, shallow depth of field, subtle 35mm film grain, premium film campaign photography, hyper-detailed, high dynamic range, professional color grade, no text, no watermark, no logo

**Shared negative prompt:**

> text, letters, numbers, typography, watermark, signature, logo, brand name, UI, screenshot, copyrighted character, cartoon, illustration, low-res, blurry, jpeg artifacts, overexposed, neon purple, magenta, violet, rainbow, messy background, floor, table, drop shadow, cast shadow plane, frame, border, checkerboard pattern, visible canvas edge, cutout halo

**Tool settings that work well:**

- Midjourney: append `--style raw --v 6.1` (use `--ar 9:16` / `--ar 16:9` as listed; for props generate on a plain dark background then remove background to transparent PNG, or use a transparent-background workflow).
- FLUX / SDXL / DALL·E / Ideogram: generate at the listed aspect ratio, then run background removal (cutout) for flying assets and inspect edges at 200% zoom.
- For flying assets, a plain solid `#0B0B0A` backdrop is easiest to key out — then export **RGBA PNG** and verify in an image editor that the corners are transparent.

---

## 2. Flying assets — transparent PNGs

Save to: `public/assets/flying/<filename>`. The four supplied core files now fill the landing bento object tiles (D, E, F) and cutout tile (C/G).

### 2.1 `clapperboard.png` — hero top-right slot

**Canvas:** 1024 × 1024 · PNG RGBA · transparent background

**Prompt:**

> A single vintage film clapperboard floating in empty space, three-quarter perspective view, hinged wooden top arm slightly open with blankslate stripes in warm amber and charcoal (no writing, no numbers, no text on the slate), matte black slate face with faint scuffs and film-set wear, brass hinge hardware, cinematic low-key studio lighting, warm tungsten amber key light from upper left, cool desaturated teal rim light from the right, subtle atmospheric haze, matte finish, hyper-detailed, premium film campaign product photography, isolated object on a fully transparent background, no stand, no hand, no floor, no cast shadow plane, no text, no watermark, no logo

### 2.2 `film-reel.png` — hero left-top slot

**Canvas:** 1024 × 1024 · PNG RGBA · transparent background

**Prompt:**

> A single vintage 35mm metal film reel floating in empty space, three-quarter view, dark gunmetal and blackened steel with warm amber rim highlights on the spokes, a short tail of blank dark celluloid film gently unspooling in a soft curve, no stand, no axle, no projector, cinematic low-key studio lighting, warm tungsten amber key light from upper left, cool desaturated teal rim light from the right, subtle atmospheric haze, matte metallic finish, hyper-detailed, premium film campaign product photography, isolated object on a fully transparent background, no floor, no cast shadow plane, no text, no watermark, no logo

### 2.3 `film-camera.png` — hero bottom-left slot

**Canvas:** 1536 × 1024 or 1024 × 1024 · PNG RGBA · transparent background

**Prompt:**

> A professional 35mm cinema camera floating in empty space, three-quarter hero angle, matte black body with brushed brass accents, large matte box lens with subtle amber and teal glass reflections, top handle and dual film magazines, no tripod, no rig, no operator, no cables, cinematic low-key studio lighting, warm tungsten amber key light from upper left, cool desaturated teal rim light from the right, subtle atmospheric haze, matte finish, hyper-detailed, premium film campaign product photography, isolated object on a fully transparent background, no floor, no cast shadow plane, no text, no watermark, no logo

### 2.4 `film-strip.png` — hero bottom-right slot

**Canvas:** 1536 × 1024 · PNG RGBA · transparent background

**Prompt:**

> A single curved S-shaped strip of blank 35mm celluloid film floating in empty space, translucent dark ribbon with crisp sprocket holes along both edges and empty dark frames (no images inside the frames, no numbers, no text), edges catching warm tungsten amber light with a faint teal sheen, gentle natural curl, cinematic low-key studio lighting, subtle haze, matte and glossy film texture, hyper-detailed, premium film campaign product photography, isolated object on a fully transparent background, no floor, no cast shadow plane, no text, no watermark, no logo

### 2.5 Optional future props (not wired yet — use if you want to extend the hero)

Same transparent-PNG rules as above.

- `spotlight.png` — 1024 × 1024: "A single vintage tungsten film spotlight on a short mount floating in empty space, three-quarter view, matte black metal housing, glowing warm amber Fresnel lens, barn doors half open, isolated object on a fully transparent background, no floor, no stand, no cast shadow plane, no text, no watermark, no logo" + shared lighting suffix.
- `lens.png` — 1024 × 1024: "A single cinema prime lens floating in empty space, three-quarter view, matte black barrel with fine amber and teal coated glass reflections, focus rings and markings deliberately blank, isolated object on a fully transparent background, no camera body, no floor, no cast shadow plane, no text, no watermark, no logo" + shared lighting suffix.

---

## 3. Scene stills — professional, moody full-bleed images

Save to: `public/assets/scenes/<filename>`. Supplied stills fill bento photo tiles A and B. Regenerate any time with the prompts below and keep the same filenames.

### 3.1 `hero-frame.jpg` — landing hero 9:16 frame

**Canvas:** 1080 × 1920 minimum (1536 × 2732 preferred) · JPG or WebP · portrait 9:16

**Placement:** center frame inside the landing hero — the UI overlays small scene metadata at the bottom, so keep the lower ~20% darker and uncluttered.

**Prompt:**

> A moody cinematic film still in portrait 9:16: a lone figure in a dark hooded coat seen from behind, walking down a rain-slicked empty street at night toward a distant glowing tungsten streetlamp and a lit doorway in thick fog, low-key lighting, deep desaturated teal-black shadows, warm amber practical light and soft amber reflection on wet asphalt, faint distant silhouetted rooftops and utility poles, volumetric fog, subtle anamorphic lens flare, shallow depth of field, 35mm film grain, muted filmic teal and amber color grade, negative space in the upper half, no text, no logos, no recognizable faces, no vehicles in focus, no copyrighted characters, cinematic low-key studio lighting, warm tungsten amber key light from upper left, subtle atmospheric haze, premium film campaign photography, hyper-detailed, high dynamic range, professional color grade, no text, no watermark, no logo

### 3.2 `cta-frame.jpg` — landing closing CTA backdrop

**Canvas:** 1920 × 1080 minimum · JPG or WebP · landscape 16:9

**Placement:** background behind the centered closing headline — the UI adds a dark overlay, so keep the center darker with glowing details toward the edges.

**Prompt:**

> A moody cinematic wide shot of an empty film studio at night, desaturated near-black room with silhouettes of film cameras, C-stands, and coiled cables, a single warm tungsten practical lamp glowing soft amber through atmospheric haze at the left edge, cool teal moonlight spilling through a high window at the right, dark negative space across the center for typography, shallow depth of field, subtle anamorphic flare, 35mm film grain, deep premium film-studio mood, no people, no text, no logos, no brand marks, cinematic low-key studio lighting, warm tungsten amber key light, cool desaturated teal rim light, subtle atmospheric haze, matte finish, subtle 35mm film grain, premium film campaign photography, hyper-detailed, high dynamic range, professional color grade, no text, no watermark, no logo

---

## 4. After generation — sourcing, licence, and credits checklist

Proper sourcing matters more than the render. For each file you add:

1. **Confirm provenance.** Prefer assets you generated yourself with the prompts above. If you use third-party stock instead (e.g. Unsplash, Pexels, a licensed stock library), use only images whose licence permits commercial use and record the photographer, source URL, and licence name.
2. **Record the source** in the manifest below.
3. **Verify the flying PNGs:** open each on a dark `#0b0b0a` background at 200% zoom — corners must be transparent, edges free of white/grey halos, no baked floor shadow, no accidental text.
4. **Match the grade:** warm tungsten amber highlights, deep teal/black shadows. Avoid purple/magenta cast.
5. **Check aspect ratios:** `hero-frame.jpg` is 9:16 portrait; `cta-frame.jpg` is 16:9 landscape; `clapperboard.png` / `film-reel.png` square; `film-camera.png` / `film-strip.png` landscape or square.
6. **File size:** keep hero-frame under ~500 KB and each flying PNG under ~400 KB (export WebP/JPEG for stills where supported; keep PNG RGBA for flying props).

### Credits manifest (current state)

The landing assets are stored as high-DPI, WebP-compressed cutouts and scene stills in `public/assets/` (each of the seven tiles is unique with zero repeats):

| Source master (`images-generated/`) | App path | Placement | Source | Licence / usage note |
|---|---|---|---|---|
| `Studio Soundstage Production Still.png` | `public/assets/scenes/studio-set.webp` | Landing bento tile A — on-set soundstage still (`Studio 03 / On set`) | Nano Banana generated 2026-12-31 | Original AI-generated asset; studio-owned |
| `Night Courier Cinema Still.png` | `public/assets/scenes/night-courier.webp` | Landing bento tile B — neo-noir movie still (`Night Courier / Pipeline`) | Nano Banana generated 2026-12-31 | Original AI-generated asset; studio-owned |
| `Vintage Cinema Camera Cutout.png` | `public/assets/flying/film-camera.webp` | Landing bento tile C — statement cutout (`Shot 03 / On set`) | Studio-generated from prompt 2.3, supplied 2026-12-26 | Original AI-generated asset; RGBA alpha verified; studio-owned |
| `Vintage Cinematic Film Reel and Strip.png` | `public/assets/flying/film-reel.webp` | Landing bento tile D — film reel object | Studio-generated from prompt 2.2, supplied 2026-12-26 | Original AI-generated asset; RGBA alpha verified; studio-owned |
| `Cinematic Amber-Teal Film Ribbon.png` | `public/assets/flying/film-strip.webp` | Landing bento tile E — film ribbon | Studio-generated from prompt 2.4, supplied 2026-12-26 | Original AI-generated asset; RGBA alpha verified; studio-owned |
| `Vintage Cinematic Clapperboard Render.png` | `public/assets/flying/clapperboard.webp` | Landing bento tile F — clapperboard object | Studio-generated from prompt 2.1, supplied 2026-12-26 | Original AI-generated asset; RGBA alpha verified; studio-owned |
| `Vintage Fresnel Spotlight Cutout.png` | `public/assets/flying/spotlight.webp` | Landing bento tile G — Fresnel spotlight object (`9:16 / Scene locked`) | Nano Banana generated 2026-12-31 + alpha matting | Original AI-generated asset; RGBA alpha verified; studio-owned |

The full-resolution masters remain in `images-generated/` for reference; the WebP-compressed copies in `public/assets/` are what ship with the app. Font licences: Geist and Red Hat Mono (SIL OFL 1.1), Phosphor Icons (MIT).
