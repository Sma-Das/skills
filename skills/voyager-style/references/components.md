# Component recipes

Every component inherits its palette and theme automatically from `.vg-page`. Structural blocks live inside `.vg-shell` so their left/right column rules and `7 × 7px` corner registration squares align seamlessly down the page.

## 1. Architectural row & animated nav rule

Wrap every horizontal band in `.vg-row` inside `.vg-shell`. Its `::after` extends the `1px` top hairline edge to full viewport width, and its `::before` stamps two `7 × 7px` square registration marks (`--vg-lines`) at the exact column intersections.

Add `.vg-nav-rule` to the very first rule below the site header for the load-time draw-in animation (`0.32s` dot fade + `0.81s` horizontal rule draw after `0.16s` delay):

```html
<div class="vg-shell">
  <div class="vg-row vg-nav-rule" aria-hidden="true"><span></span></div>
  <section class="vg-row vg-panel">...</section>
</div>
```

## 2. Generative hero sheet + split cover

The hero stacks a full-bleed interactive `<canvas>` generative scientific sheet above a two-column split title panel.

```html
<header class="vg-hero">
  <div class="vg-stage" data-vg-hero>
    <canvas class="vg-stage-canvas" aria-hidden="true"></canvas>
    <div class="vg-handles" aria-label="Interactive diagram handles"></div>
    <button type="button" class="vg-stage-toggle" data-vg-hero-toggle aria-pressed="false" aria-label="Pause hero animation">
      Pause
    </button>
  </div>

  <div class="vg-shell">
    <div class="vg-row vg-cover">
      <h1 class="vg-cover-title">
        <span>Introducing Meridian</span>
        <strong>Helios</strong>
      </h1>
      <div class="vg-cover-details">
        <p>A frontier research program pairing autonomous simulation models with engineering teams to solve longstanding problems in physics and software.</p>
        <a class="vg-btn vg-btn-accent" href="#capabilities">
          See results <span aria-hidden="true">↓</span>
        </a>
      </div>
    </div>
  </div>
</header>
```

Wire up with `mountHeroSheet(document.querySelector('[data-vg-hero]'))` from `assets/js/hero-sheet.js`. It renders all 5 regions of the scientific sheet:
1. Left drifting hollow-square particle spray + cyan ruled column
2. Center interactive ray emitter + swirling cyan-to-lime fluid contour plume
3. Vertical sinusoidal telemetry trace + right cyan ruled column
4. Upper-right rotating orbital spirograph on fine ruled graph paper
5. Lower-right acid-lime stipple density field

Visitors can drag the emitter square (or any divider square) with pointer or keyboard arrows (`Escape` releases); released handles spring smoothly back over `1.25s`.

## 3. Rotating testimonial wash card

An inset `--vg-wash` card with a hairline vertical divider between attribution/mark and quote, a bottom triangular speech pointer aligned to the active partner tab, an 8-second auto-advance timer (pausing on hover, focus, or offscreen), and manual play/pause + prev/next controls.

```html
<section class="vg-row vg-panel vg-quotes" data-vg-quotes>
  <div class="vg-quotes-bar">
    <span class="vg-quotes-eyebrow">Partner perspectives</span>
    <div class="vg-quotes-controls">
      <button type="button" class="vg-icon-btn" data-vg-quotes-toggle aria-label="Pause testimonials">❚❚</button>
      <span class="vg-quotes-count" data-vg-quotes-count>1 of 4</span>
      <button type="button" class="vg-icon-btn" data-vg-quotes-prev aria-label="Previous testimonial">←</button>
      <button type="button" class="vg-icon-btn" data-vg-quotes-next aria-label="Next testimonial">→</button>
    </div>
  </div>
  <div class="vg-quote-card" data-vg-quote-card>
    <figure class="vg-quote-figure" data-vg-quote-item="0">
      <div class="vg-quote-meta">
        <span class="vg-quote-org">Kestrel Photonics</span>
        <figcaption>Elena Park, Chief Architect</figcaption>
      </div>
      <blockquote><p>“...”</p></blockquote>
    </figure>
    <!-- Repeat .vg-quote-figure[hidden] for each partner -->
    <span class="vg-quote-pointer" data-vg-quote-pointer aria-hidden="true"></span>
  </div>
  <ul class="vg-quote-tabs" role="tablist" aria-label="Partner quotes">
    <li><button type="button" role="tab" aria-selected="true" data-vg-quote-tab="0">Kestrel Photonics</button></li>
  </ul>
</section>
```

## 4. Two-column editorial intro (sticky lead)

Left column holds a large balanced callout that sticks as the reader scrolls through the right-hand multi-paragraph narrative.

```html
<section class="vg-row vg-panel vg-editorial">
  <div class="vg-editorial-lead">
    <p>If your team is working on a frontier engineering problem, <a href="#contact">get in touch</a>.</p>
  </div>
  <div class="vg-editorial-body">
    <p>...</p>
  </div>
</section>
```

## 5. Expandable visual-tour header + 3-over-4 halftone capability grid

When you have 7 capabilities (`count % 4 === 3`), set the top 3 cards to span 4 of 12 columns and the bottom 4 cards to span 3 of 12 columns, separated by `1px` `--vg-rule` gaps (`gap: 1px; background: var(--vg-rule)`).

Each card contains a monospace index (`01`..`07`), a `<span class="vg-plate" data-vg-plate="stack|matrix|slot|gripper|caliper|candles|socket|radar"></span>` mounted via `mountInteractivePlates()` from `assets/js/plates.js`, and a title with a downward jump arrow. Hovering or focusing washes the card background to `--vg-wash`, nudges the arrow `+3px`, and drives the plate's interruptible mechanical hover choreography (`600ms/400ms` CSS or `createHoverClock()` rAF). See [hover-plates.md](hover-plates.md) for every archetype and material recipe.

Above the grid sits a header with a `Play visual tour` pill button that expands a `.vg-tour-drawer` using the paper-curtain reveal (`::after` wiping `scaleY(1 → 0)` over `300ms`).

## 6. Generative section dividers (`helix`, `waveform`, `flow`, `vortex`)

Insert a `149px`-tall ruled graph band between major page movements. It draws a `20px × 14.2857%` sub-grid with 6 square registration marks (left, center, right on top & bottom edges) and mounts a Canvas 2D simulation via `mountDivider(el)`:

```html
<div class="vg-row vg-divider-band" aria-hidden="true">
  <div class="vg-divider-graph" data-vg-divider="helix">
    <canvas></canvas>
  </div>
</div>
```

Available variants in `assets/js/dividers.js`:
- `helix` — drifting hollow squares streaming along a counter-phased double-helix sine wave
- `waveform` — three Gaussian-modulated oscillating telemetry traces drifting across the graph grid
- `flow` — swirling fluid contour ribbons with cyan-to-lime gradient fills, internal streamlines, dotted field, and rotated hollow squares
- `vortex` — 80 spiral arms of dotted particles orbiting a central eye

## 7. Sticky chapter navigation bar

Docks below the site header once the user scrolls into the numbered chapters. Shows a `--vg-wash` strip framed by top/bottom hairline rules, 4 corner registration squares, a horizontal reading-progress rule along its bottom edge (`--vg-progress`), the active chapter title, and a collapsible dropdown sheet listing every chapter.

## 8. Before / after comparison slider

Pairs two stacked layers (rendered view below, wireframe/analytical view clipped on top via `clip-path: inset(0 calc(100% - var(--vg-split)) 0 0)`), driven by an accessible full-bleed `<input type="range" min="0" max="100" step="any">` with a crisp white vertical divider, floating corner labels, and a centered dual-arrow circular drag handle.

## 9. Checkpoint pass-rate matrix explorer

Tracks thousands of tests or simulation cases across 6 time checkpoints. Each checkpoint renders a square grid heatmap with a synchronized pinned cursor coordinate. Below a hairline rule, a 15 × 15 magnified local loupe highlights the exact cell under the cursor alongside its monospace identifier, description, pass/miss status, and a 6-step horizontal timeline scrubber. Hovering previews any cell; clicking pins it; arrow keys move the cursor or step across checkpoints.
