# Tokens

These values were measured from the computed styles, CSS modules, and WebGPU shader constants of `openai.com/index/voyager/` in light and dark modes. The skill ships both themes natively — the source page itself supports `prefers-color-scheme: dark` as well as explicit light/dark switching.

## Colour

### UI palette

| Role | Light (source) | Dark (source) | Skill token | Notes |
| --- | --- | --- | --- | --- |
| Paper (page & panels) | `#fdfdfd` | `#000000` | `--vg-paper` | Opaque background for reading panels and hero plate |
| Primary ink | `#000000` | `#ffffff` | `--vg-ink` | Display headings, primary body, active tabs |
| Muted ink | `rgba(0,0,0,.64)` | `rgba(255,255,255,.68)` | `--vg-muted` | Captions, metadata, timestamps (≥ 6:1 contrast) |
| Graphics / marks | `#07675f` | `#83e5d3` | `--vg-graphics` | Registration squares, SVG plate ink, divider strokes, active markers |
| Structural lines | `var(--vg-graphics)` | `var(--vg-graphics)` | `--vg-lines` | Drives derived rules, grid, and square dots |
| Cyan accent | `#a7f1fb` | `#166778` | `--vg-cyan` | Primary CTA pill, plate cyan fills, highlight accents |
| Lime accent | `#bbfc78` | `#496d24` (`#638d36` exact) | `--vg-lime` | Primary CTA hover, plate lime fills, warm plume highlights. Dark default is darkened from `#638d36` (3.9:1 with white text) to `#496d24` (5.4:1 AA); set `data-fidelity="exact"` for `#638d36`. |
| Tint base | `#a4f0fb` | `#11463f` | `--vg-tint` | Feeds `--vg-wash` |
| Shadow | `#002b21` | `#000000` | `--vg-shadow` | Subtle print tone |

### Derived tokens (`color-mix`)

| Token | Formula | Role |
| --- | --- | --- |
| `--vg-wash` | `color-mix(in srgb, var(--vg-graphics) 4%, color-mix(in srgb, var(--vg-tint) 11%, var(--vg-paper)))` | Testimonial card surface, sticky chapter nav bar, card hover fill |
| `--vg-eyebrow-bg` | `color-mix(in srgb, var(--vg-graphics) 6%, var(--vg-wash))` | Numbered chapter badge (`01 Chip design`) |
| `--vg-rule` | `color-mix(in srgb, var(--vg-lines) 22%, var(--vg-paper))` | Full-bleed row borders, vertical column borders, divider grid lines |
| `--vg-grid` | `color-mix(in srgb, var(--vg-lines) 6%, transparent)` | 24px × 24px background graph paper behind gutters |
| `--vg-graph` | `linear-gradient(var(--vg-grid) 1px, transparent 1px), linear-gradient(90deg, var(--vg-grid) 1px, transparent 1px)` | Background paper texture (`background-size: 24px 24px`, anchored `center top`) |
| `--vg-dots` | `linear-gradient(to right, var(--vg-lines) 7px, transparent 7px calc(100% - 7px), var(--vg-lines) 0)` | Single-element pair of 7 × 7px corner registration squares |

### Hero generative print palette

Extracted directly from the source WebGPU fragment shader (`printPaper`):

| Role | Light hex | Dark hex | Used on |
| --- | --- | --- | --- |
| `paper` | `#fdfdfd` | `#010101` | Canvas ground |
| `band` | `#a4f0fb` | `#103a33` | Left & right cyan ruled strip columns |
| `spiralPaper` | `#bbfc78` | `#244229` | Lower-right stipple field panel |
| `marks` | `#007b5e` | `#c9fff3` | Axes, rulings, rays, sine trace, orbital rings, stipple dots, registration squares |
| `flow1` | `#a4f0fb` | `#114650` | Fluid contour plume — cool outer wash |
| `flow2` | `#4dc3af` | `#116851` | Fluid contour plume — mid turquoise body |
| `flow3` | `#bbfc78` | `#466a29` | Fluid contour plume — warm acid-lime crests |
| `edge1` | `#007e8c` | `#c7f9ff` | Plume contour pen — cool stroke |
| `edge2` | `#007b5e` | `#c9fff3` | Plume contour pen — mid stroke |
| `edge3` | `#377a23` | `#e2ffc3` | Plume contour pen — warm crest stroke |

## Type

The source uses OpenAI Sans (weights 400, 500, 600) plus a clean geometric monospace for indices, timestamps, and code labels. Because OpenAI Sans is proprietary, the skill pairs **Inter** / **Plus Jakarta Sans** (or system geometric sans fallback) at weight 500 for display and 400 for body copy, with **JetBrains Mono** / **ui-monospace** for indices and telemetry.

| Role | Size | Weight | Line height | Tracking | Notes |
| --- | --- | --- | --- | --- | --- |
| Hero title (`strong`) | `min(clamp(4rem, 4rem + (100vw - 23.4375rem) * 48 / 1065, 7rem), 24cqi)` | 500 | `min(clamp(4.4rem, ..., 7.7rem), 26.4cqi)` | `-0.02em` | Container-sized (`cqi`) so the product name never overflows its half-panel |
| Hero kicker (`h1` prefix) | `1.25rem` (20px) | 500 | `1.1` (22px) | `-0.017em` | Regular-size line directly above the oversized title |
| Hero lead copy | `1.5rem` (24px) desktop / `1rem` mobile | 500 | `1.15` | `-0.018em` | `text-wrap: pretty` |
| Section heading (`h2`) | `clamp(2rem, 2rem + (100vw - 23.4375rem) * 16 / 1065, 3rem)` | 500 | `1.18` | `-0.02em` | `text-wrap: balance` |
| Subheading (`h3`) | `clamp(1.5rem, 1.5rem + (100vw - 23.4375rem) * 8 / 1065, 2rem)` | 500 | `1.22` | `-0.017em` | |
| Card title / quote | `1.25rem` (20px) | 500 | `1.25` | `-0.02em` | |
| Body copy (`p`) | `1rem` (16px) | 400 (`strong` 600) | `1.6` | `0` | Max measure ~64ch |
| Eyebrow pill & CTA | `0.875rem` (14px) | 500 | `1.4` | `0` | Pill radius `999px` |
| Index / caption / mono | `0.75rem` (12px) | 500 | `1.35` | `0.02em` | `tabular-nums`, monospace |

## Grid & geometry

- **Background graph paper**: 24px × 24px (`1.5rem`) square grid centered horizontally (`background-position: center top`). Visible in the left and right page gutters; masked behind opaque `--vg-paper` content panels.
- **Content column**: `min(100% - 2rem, 1080px)` centered (`--vg-col-max: 1080px`), framed by left and right `1px solid var(--vg-rule)` borders.
- **Full-bleed horizontal rules**: Every `.vg-row` draws a `1px` top border that extends full viewport width (`100vw` via `::after`) while keeping its pair of `7px × 7px` registration squares (`::before`, `inset-inline: -4px; top: -4px`) pinned strictly to the content column's left and right corners.
- **Section padding**: `--vg-pad: 1.5rem` (24px) below `48rem`, `2rem` (32px) at `≥ 48rem`.
- **Divider band**: `149px` tall, ruled on a `20px × 14.2857%` (7 rows) sub-grid with `7px × 7px` registration squares at left, center (`calc(50% - 3px)`), and right on both top and bottom borders.
- **Radius**: `0px` on all structural architectural panels, hero split, capability cards, sticky bar, and matrix cells. `12px` on the inset testimonial wash card and media frames. `999px` on pill buttons, chapter eyebrow badges, and comparison drag handles.

## Motion

| Animation | Duration | Easing | Details |
| --- | --- | --- | --- |
| Nav rule squares fade-in | `320ms` | `ease-out` | Registration dots appear at `t = 0s` |
| Nav rule line draw-out | `810ms` (`160ms` delay) | `ease-in-out` | Two hairline spans grow `scaleX(0 → 1)` from each corner square |
| Hero intro phase 0 — Axes & marks | `0.00s → 1.35s` | Smoothstep | Registration squares stamp in; long axes extend outward |
| Hero intro phase 1 — Grid & bands | `0.50s → 2.10s` | Smoothstep | Fine ruled grids & cyan columns wash in; sine centerline draws |
| Hero intro phase 2 — Rays & wave | `1.55s → 3.45s` | Smoothstep | Dotted ray fan launches from emitter; sine amplitude blooms |
| Hero intro phase 3 — Plume & field | `2.05s → 5.60s` | Smoothstep | Fluid contour curls rise; orbital rings & lime stipple expand |
| Hero intro phase 4 — Contour pen | `3.70s → 7.00s` | Smoothstep | Pen traces contour outlines & fills plume crests |
| Hero ambient panel morph | `25s` cycle (`5s` × 5 states) | Quintic `t³(10 + t(6t − 15))` | Dividers glide smoothly between 5 balanced sheet layouts (`1.42s–4.20s` vertical, `1.15s–3.70s` horizontal) |
| Hero handle release spring | `1.25s` | Cubic `(1 − t)³(1 + 2t)` | Dragged emitter or divider glides smoothly back to its live keyframe |
| Halftone plate hover | `400ms` out / `600ms` in | `cubic-bezier(.3333, 0, .6667, 1)` | Isometric SVG sub-groups separate, pulse, or shift on card hover/focus |
| Testimonial auto-rotation | `8000ms` interval | `300ms` crossfade | Pauses on pointer hover, keyboard focus, offscreen, or reduced motion |
| Visual tour curtain reveal | `300ms` | `cubic-bezier(.4, 0, .2, 1)` | Paper overlay wipes away via `transform-origin: center bottom; scaleY(1 → 0)` |
| Sticky chapter nav transitions | `200ms` | `cubic-bezier(.33, 1, .68, 1)` | Rolling chapter title, chevron rotation, dropdown sheet expand |
| UI short / medium transitions | `200ms` / `300ms` | `cubic-bezier(.4, 0, .2, 1)` | Button hover (`--vg-cyan` → `--vg-lime`), card wash hover |
