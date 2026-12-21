---
name: voyager-style
description: "Restyle a research announcement, technical launch page, or interactive case-study showcase in the design language and generative motion of OpenAI Voyager (openai.com/index/voyager/): architectural graph paper with 7px corner registration squares, deep-teal lines with cyan and acid-lime accents, native light and dark themes, an interactive multi-panel scientific hero sheet with draggable square nodes, animated halftone isometric capability cards, generative canvas section dividers (helix, waveform, flow, vortex), a before/after comparison slider, and a checkpoint pass-rate matrix explorer. Use when the user names OpenAI Voyager or asks for a scientific editorial launch page with architectural graph paper, generative fluid/orbital diagrams, registration marks, and interactive benchmark or case-study modules. Not for developer CLI quickstarts with copyable commands (use cloudflare-artifacts-style) or neutral data dashboards (use hairline-ui)."
---

# Voyager style

Use [OpenAI Voyager](https://openai.com/index/voyager/) as the visual and motion reference. The aesthetic is scientific drafting paper paired with live generative diagrams: opaque white (or pure black in dark mode) editorial panels sitting over a faint 24px square grid, full-bleed hairline rules pinned at column intersections by `7 × 7px` square registration marks, deep-teal structural ink (`#07675f` light / `#83e5d3` dark), and vivid cyan (`#a7f1fb`) and acid-lime (`#bbfc78`) reserved strictly for generative data graphics, halftone plates, and the primary CTA pill.

Keep the user's own product name, mark, research data, partner quotes, and copy. Do not reproduce OpenAI's logo, wordmark, Voyager or GPT-Ada names, or partner photography. Draw original halftone SVG plates and domain-specific examples for the user's subject.

Start from the [working Helios specimen](assets/specimen.html) (serve `skills/` over HTTP because it uses ES modules). Read [tokens](references/tokens.md) for the exact light/dark palettes, `color-mix()` derivations, fluid type scale, and motion schedule, [hover-plates](references/hover-plates.md) for the mechanical hover-state choreography and halftone SVG plate grammar, and [components](references/components.md) for the markup and JS wiring.

## Architectural graph paper & registration marks

- Cover the page background in a centered `24px × 24px` graph grid (`--vg-graph`, 6% of `--vg-lines`) and mask it behind opaque `--vg-paper` reading panels inside `.vg-shell`. Leave the grid visible in the side gutters.
- Give every horizontal band `.vg-row`. Its `::after` extends the `1px` top hairline rule to full viewport width (`100vw`), while its `::before` paints two `7 × 7px` square registration marks (`--vg-dots`) right over the left and right column intersections.
- Put `.vg-nav-rule` on the top rule below the site header so the squares fade in (`320ms ease-out`) and the hairline rules draw outward from each square (`810ms ease-in-out` after `160ms` delay) on load.
- Keep structural containers, cards, sticky bars, and matrix cells strictly square (`border-radius: 0`). Reserve `10px` radius for inset media frames and the testimonial wash card, and `999px` for pill buttons, chapter eyebrow badges, and drag handles.

## Palette & native dark mode

Both light and dark themes are native to the source design:

- **Light**: `#fdfdfd` paper, `#000000` ink, `#07675f` graphics/marks, `#a7f1fb` cyan CTA fill (shifts to `#bbfc78` acid lime on hover), `#a4f0fb` tint feeding `--vg-wash`.
- **Dark**: `#000000` paper, `#ffffff` ink, `#83e5d3` luminous mint graphics/marks, `#166778` deep-teal CTA fill, `#11463f` tint feeding `--vg-wash`.
- Because white text on the source's dark-mode lime (`#638d36`) sits at 3.9:1, `--vg-lime` defaults to `#496d24` (5.4:1 AA) in dark mode. Add `data-fidelity="exact"` on `.vg-page` to restore `#638d36`.
- Follow `prefers-color-scheme` automatically and allow `[data-theme="light"|"dark"]` overrides.

## The generative hero sheet

Mount `mountHeroSheet()` from [hero-sheet.js](assets/js/hero-sheet.js) on `.vg-stage` above the 2-column `.vg-cover` split title:

1. **Five-phase draw-in (`0–7s`)**: registration squares and axes (`0–1.35s`), ruled grids and cyan columns (`0.50–2.10s`), dotted radial rays and sine wave (`1.55–3.45s`), fluid contour plume, orbital spirograph, and lime stipple field (`2.05–5.60s`), and final contour pen strokes (`3.70–7.00s`).
2. **25-second panel morphing**: dividers glide smoothly between 5 balanced scientific sheet layouts every 5 seconds using quintic smoothstep `t³(10 + t(6t − 15))`.
3. **Interactive square nodes**: render accessible `.vg-handle` buttons over the flow emitter and key panel intersections. Dragging the emitter bends the ray fan and stirs the fluid plume live; releasing any handle springs it smoothly back over `1.25s` via `(1 − t)³(1 + 2t)`. Always include a Pause/Play control and render the calm settled frame immediately under `prefers-reduced-motion: reduce`.

Below the sheet, split the cover 50/50 at `≥ 44rem`: container-sized display title (`min(clamp(3.75rem, ..., 6.75rem), 23cqi)`) under a small regular-weight prefix on the left, balanced lead copy and one cyan pill CTA on the right.

## Page rhythm & interactive modules

Compose the page as a sequence of bordered `.vg-row` bands inside `.vg-shell`:

1. **Rotating testimonial wash card (`mountQuotes`)**: inset `--vg-wash` card with a hairline vertical divider between organization/attribution and quote, a triangular pointer tracking the active partner tab below, an 8-second timer that pauses on hover/focus/offscreen, and manual play/pause + prev/next buttons.
2. **Sticky two-column editorial intro**: large balanced callout pinned with `position: sticky` beside the multi-paragraph narrative.
3. **Capabilities + visual tour (`mountTour`, `mountInteractivePlates`)**: header with a dark `Play visual tour` pill that expands a drawer via a bottom-anchored paper curtain (`scaleY(1 → 0)` over `300ms`), followed by a **3-over-4 hairline card grid** (3 cards × 4 cols over 4 cards × 3 cols on 12 columns when showing 7 items). Mount [plates.js](assets/js/plates.js) so hovering or keyboard-focusing a card washes its surface to `--vg-wash`, nudges the jump arrow down `3px`, and drives an interruptible mechanical hover animation (`stack` wafer separation + stretching corner projection lines, `matrix` randomized `24ms` staggered cyan→lime tile burst, `slot` isometric block seating with collapsing dotted plumb lines, `gripper` symmetrical hatched pincers + blooming orb glow, `caliper` sweeping `24°→118°` arm with live arcs and lime sector, `candles` left-to-right staggered wave lift, `socket` `<clipPath>`-masked cube seating, or `radar` 360° 16-wedge sweep). See [hover-plates.md](references/hover-plates.md) for exact timings and custom-plate rules.
4. **Generative section dividers (`mountDivider`)**: `149px` tall `20px × 7-row` ruled graph bands with 6 registration squares (left, center, right on top and bottom edges) running one of four Canvas simulations from [dividers.js](assets/js/dividers.js): `helix`, `waveform`, `flow`, or `vortex`.
5. **Sticky chapter bar (`mountChapterNav`)**: docks below the top header in `--vg-wash` with 4 corner registration squares, a horizontal `--vg-graphics` reading progress rule along its bottom edge, and a collapsible index sheet.
6. **Deep-dive modules (`mountCompare`, `mountExplorer`)**: pair numbered `.vg-eyebrow` study sections with an accessible `<input type="range">` before/after `clip-path` comparison slider and a 6-checkpoint pass-rate pixel matrix explorer with a synchronized pin cursor, `15 × 15` magnified loupe, and horizontal checkpoint timeline.
7. **Closing invitation**: centered display question with primary cyan/lime CTA and secondary ink pill.

## Apply & check

1. Copy [voyager.css](assets/voyager.css) and `assets/js/` (`hero-sheet.js`, `dividers.js`, `plates.js`, `interactions.js`) into the project, or translate [tokens.md](references/tokens.md) into the app's styling system.
2. Wrap the root in `.vg-page`, place structural bands inside `.vg-shell` with `.vg-row`, and wire the interactive modules needed for the product's actual evidence (drop modules that don't have real product content).
3. Test in light mode, dark mode, and at `390px` mobile width served over HTTP against [specimen-light.png](assets/specimen-light.png), [specimen-dark.png](assets/specimen-dark.png), [cards-light.png](assets/cards-light.png), [cards-hover-dark.png](assets/cards-hover-dark.png), [explorer-dark.png](assets/explorer-dark.png), and [mobile-light.png](assets/mobile-light.png). Confirm zero horizontal overflow, crisp `7px` registration alignment, keyboard drag/Escape on hero handles, smooth mid-flight hover reversal on capability plates, pause controls on auto-advancing widgets, and calm settled visuals under `prefers-reduced-motion: reduce`.
4. Run `node --test skills/voyager-style/assets/js/hero-sheet.test.mjs` if you modify the sheet timing or divider equations.

![Helios specimen hero in light mode](assets/specimen-light.png)
