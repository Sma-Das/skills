# Hover states & animated halftone plates

OpenAI Voyager's hover states feel mechanical, crisp, and tactile rather than decorative. Every interactive surface uses an explicit material response paired with asymmetric enter/leave motion that reverses cleanly if the pointer leaves mid-animation.

## Surface & control hover grammar

| Element | Rest state | Hover / focus-visible state | Timing & easing |
| --- | --- | --- | --- |
| Primary CTA pill (`.vg-btn-accent`) | `--vg-cyan` (`#a7f1fb` / `#166778`) | `--vg-lime` (`#bbfc78` / `#496d24`) | `200ms cubic-bezier(.4, 0, .2, 1)` |
| Capability card (`.vg-card`) | `--vg-paper` (`#fdfdfd` / `#000`) | `--vg-wash` tinted fill + jump arrow nudges `+3px` down + inner SVG plate animates | `200ms` surface wash; plate `600ms` in / `400ms` out |
| Hero square handle (`.vg-handle`) | Hidden selection reticle (`opacity: 0; scale: 1.35`) | Crisp double-ring square reticle snaps in (`opacity: 1; scale: 1`), tightens to `scale: 0.85` while dragging | `140ms` opacity, `200ms ease-out` scale |
| Hero HUD controls (`.vg-stage-hud`) | `opacity: 0` on fine pointers | Fades in (`opacity: 1`) on stage hover, focus-within, or while paused (always visible on coarse touch) | `200ms` |
| Testimonial partner tabs | `--vg-muted` | `--vg-ink` (weight `600` when active); triangular card pointer glides horizontally to the tab center | `200ms` color; `300ms cubic-bezier(.33, 1, .68, 1)` pointer |
| Sticky chapter nav trigger | `--vg-ink` | `--vg-graphics` highlight on desktop hover | `200ms cubic-bezier(.33, 1, .68, 1)` |

Guard hover-only surface shifts with `@media (hover: hover)` so touch taps never get stuck in a hovered state, and always mirror pointer hover on `:focus-visible` for keyboard navigation.

## Halftone SVG material recipe

Every capability illustration lives in a `viewBox="-200 -100 400 200"` SVG colored from `currentColor` (`--vg-graphics`) plus 4 shared `<defs>` materials:

1. **Dotted drafting ink**: `stroke="currentColor" stroke-width="1.15" stroke-dasharray=".1 1.65" stroke-linecap="round"`. This gives every technical outline its signature stippled plotter texture.
2. **Cyan & lime halftone fills**: `4 × 4` `<pattern>` combining a 42% wash rect, a `.97px` accent dot at `(1, 1)`, and a `.72px` `currentColor` dot at `(3, 3)`.
3. **Diamond mesh hatch**: `6 × 10` `<pattern>` drawing `M0 5 3 0 6 5 3 10Z` at `0.62px` stroke for optical/wireframe inner surfaces.
4. **Core lime glow**: `<radialGradient>` fading from `var(--vg-lime)` to transparent, used inside stacked wafer cores and robotic targets.

## The 8 mechanical hover plate archetypes

Implemented in [plates.js](../assets/js/plates.js) using either asymmetric CSS transforms (`cubic-bezier(.3333, 0, .6667, 1)`, `600ms` enter / `400ms` leave) or `createHoverClock()` — an interruptible `requestAnimationFrame` driver whose duration scales by `|target - current|` so leaving mid-hover smoothly reverses without snapping:

| Plate (`data-vg-plate`) | Mechanical hover choreography | Engine & timing |
| --- | --- | --- |
| `stack` | Top wafer rises (`-13px`), bottom substrate drops (`+13px`), vertical dotted corner leader lines stretch outward from the center tier (`scaleY(1.24)` / `scaleY(1.20)`), and the center radial lime aura brightens | CSS `600ms` in / `400ms` out (`cubic-bezier(.3333, 0, .6667, 1)`) |
| `matrix` | A 5 × 5 chip starts with a lit lime diagonal; on every hover, the other 20 cyan tiles shuffle randomly and cascade to lime with `24ms` stagger per tile (`160ms ease-out`), cascading back on leave | JS-shuffled CSS `transition-delay` (`24ms × order`) |
| `slot` | An isometric lime T-block hovers `62px` above a matching recess; on hover it descends smoothly into place while 3 vertical dotted plumb lines collapse dynamically to zero length | `createHoverClock` (`750ms` in / `550ms` out, smoothstep) |
| `gripper` | Mirrored hatched pincer arms slide inward `±22px` toward a diamond-mesh orb whose radial lime core blooms (`scale(1.18)`) | CSS `600ms` in / `400ms` out |
| `caliper` | Hinged upper arm sweeps open from `24°` to `118°` along a 25-tick protractor while 2 concentric dotted arcs, 4 radial spokes, and a fine-lime angle sector sweep open live behind it | `createHoverClock` (`850ms` in / `550ms` out, smoothstep) |
| `candles` | 27 halftone candlesticks ride a left-to-right staggered wave (`smoothstep((t − 0.02·i) / 0.4)`) with parabolic overshoot lift (`+12·4e(1−e)`) and height expansion while the quadratic Bezier curve rises beneath them | `createHoverClock` (`850ms` in / `550ms` out) |
| `socket` | An isometric lime cube with 3 hanging dotted guide rails lowers `translateY(-66px → 0)` directly into an SVG `<clipPath>` matching the isometric well's rim | CSS `700ms` in / `500ms` out |
| `radar` | A 16-wedge fine-lime halftone beam sweeps `360°` around an elliptical polar grid, lighting up 4 target blips as the beam passes over them | `createHoverClock` (`1400ms` in / `550ms` out) |

## Designing custom plates for another product

When adapting `voyager-style` to a different domain, keep the **same material grammar** (dotted plotter outlines, 4×4 halftone cyan/lime patterns, `--vg-paper` knockouts behind overlapping shapes) and pick **one physical verb per card**: *separate along projection lines*, *cascade across a grid*, *seat into a clipped socket*, *clamp symmetrically*, *sweep an angular sector*, or *propagate a staggered wave*. Keep rest states balanced and complete — hover should reveal mechanism, never hide essential meaning.
