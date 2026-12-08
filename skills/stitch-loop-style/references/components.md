# Components

Each recipe gives the markup that [stitch-loop.css](../assets/stitch-loop.css) and the motion files expect. [The specimen](../assets/specimen.html) uses every one, with the script that wires them up at the bottom. The `data-lm-*` attributes, `.lm-*` classes, and the scripts are documented in [stitch-loop-motion](../../stitch-loop-motion/SKILL.md).

## Page

```html
<body class="sl-page">
  <header class="sl-dock" data-in-view="true">…</header>
  <main>
    <section class="sl-section sl-container" data-in-view="true">
      <div class="sl-heading" data-lm-rise>
        <h2 class="sl-h1">Meet your agents</h2>
        <p>One mono line, sentence case, no full stop</p>
      </div>
      …
    </section>
  </main>
  <footer class="sl-footer">…</footer>
</body>
```

Put `data-in-view="true"` on each section and on any card that should enter on its own. `inView(document)` takes it from there. Without scripts, everything stays visible.

## Dock header

```html
<header class="sl-dock" data-in-view="true">
  <nav class="lm-dock-bar" aria-label="Product">
    <a href="#top" class="sl-wordmark" data-lm-enter="dock" style="--lm-delay: 40ms">Name</a>
    <span class="sl-tag" data-lm-enter="dock" style="--lm-delay: 100ms">Preview</span>
  </nav>
</header>
```

`dock(header)` sets `data-scrolled` and `data-hidden`. The bar holds the wordmark, a small outlined tag, and at most one or two links. Keep the menu out of it.

## Buttons

| Class | Use |
| --- | --- |
| `.sl-button .sl-button-glow` | The one call to action per screen. Frosted, lit from below in mint and lilac, with a gradient rim |
| `.sl-button .sl-button-solid` | A strong secondary action, in ink |
| `.sl-button .sl-button-frost` | A secondary action on a busy background |
| `.sl-button .sl-button-quiet` | A text action |

Add `.lm-press` for the lift and press.

## Hero and stage

```html
<section class="sl-hero" data-in-view="true">
  <div class="sl-hero-head">
    <p class="sl-eyebrow" data-lm-enter style="--lm-delay: 60ms; --lm-dur: .74s">Eyebrow</p>
    <h1 class="sl-display" data-lm-enter style="--lm-delay: 160ms; --lm-dur: .82s">Headline</h1>
  </div>
  <div class="sl-hero-actions">
    <a class="sl-button sl-button-glow lm-press" data-lm-enter style="--lm-delay: 280ms">Get started</a>
  </div>
  <p class="sl-hero-descriptor" data-lm-enter style="--lm-delay: 350ms">One muted line</p>
  <div class="sl-stage lm-shrink" id="stage">
    <div class="sl-stage-word" aria-hidden="true">
      <span data-lm-enter="left" style="--lm-delay: 460ms">R</span>
      <div class="sl-rings" id="rings" data-lm-enter="core" style="--lm-delay: 560ms">
        <svg class="sl-rings-shape" viewBox="0 0 552 269">
          <circle cx="133.8" cy="134.5" r="115.3"/><circle cx="418.2" cy="134.5" r="115.3"/>
        </svg>
        <ol class="sl-stage-labels" aria-label="How it works">
          <li data-orbit-at="left">Step<br>one</li>
          <li data-orbit-at="innerRight">Step<br>two</li>
          <li data-orbit-at="right">Step<br>three</li>
          <li data-orbit-at="innerLeft">Step<br>four</li>
        </ol>
      </div>
      <span data-lm-enter="right" style="--lm-delay: 660ms">t</span>
    </div>
  </div>
</section>
```

```js
mountOrbit(rings, {
  track: figureEight(),
  checkpoints: ["left", "innerRight", "right", "innerLeft"],
  labels: rings.querySelectorAll("[data-orbit-at]"),
});
scrollVars(document.getElementById("stage"));
```

The comet visits the checkpoints in the order left, inner right, right, inner left, so list the steps in that order. The word is a three-column grid: whatever comes before the round letters goes in the first span and whatever follows goes in the last. The middle column is sized so the rings sit on the baseline with the x-height equal to their diameter. Under 600px the labels move above and below the rings.

## Cards

```html
<article class="sl-card" data-lm-tilt data-in-view="true">
  <div>
    <div class="sl-gauge" aria-hidden="true">
      <svg viewBox="0 0 76 76">
        <circle class="track" cx="38" cy="38" r="36"/>
        <circle class="arc" cx="38" cy="38" r="36" pathLength="100" transform="rotate(-90 38 38)" data-lm-gauge style="--lm-gauge: 34"/>
      </svg>
      <svg class="icon" viewBox="0 0 24 24">…</svg>
    </div>
    <h3 class="sl-h3 sl-card-title">Speed</h3>
    <p class="sl-label sl-card-kicker">Page load</p>
    <p class="sl-body sl-card-body">Two lines at most, with <span class="sl-mark">a source</span> named in a pill.</p>
  </div>
</article>
```

- `.sl-card-featured` puts the copy and a metric side by side. The metric is `.sl-metric` (value, two-line label, delta), then a `.sl-chart` holding a `.sl-marker` and `.sl-bars` with `data-lm-bars`. Mark the current bars `data-now`.
- A row of cards in `.sl-loops[data-lm-expand-row]` makes room for the card under the pointer: it widens and slides in a chart while the others narrow. Each card holds a `data-lm-copy` column (the gauge, a `data-lm-head` with the title and kicker, and a `data-lm-desc` with the description twice, as `data-lm-rest` and `data-lm-open`) and a `.sl-xchart` with `data-lm-more`. Give each card `tabindex="0"` and call `expandRow(row)`. The specimen shows three charts:
  - **Line.** `.sl-plot` holding an SVG with a `.muted` and an `.accent` path (`data-lm-draw`, `pathLength="1"`), a `.sl-plot-dot` (`data-lm-pop`), and a `.sl-plot-marker` (`data-lm-drop`), then a `.sl-ranges` row with one `data-active` range.
  - **Columns.** `.sl-columns` with `data-lm-cols`, five `.track` and `.fill` pairs with `--fill` heights, and a label under each. Mark the current one `data-active`. Add `data-chart="columns"` to the chart.
  - **Goal.** `data-lm-chart="goal"` on the chart, for the source's tighter draw timings. A line chart with a dot grid (`.dots`), a dashed `.target` line, an area (`data-lm-fill`), and a marker where the work started. The `.sl-ranges` row ends in a dashed `data-add` pill.
- For a metric that isn't set up yet, replace the track and arc with one `<circle class="dashed">`.
- Call `stagger(row)` so the cards tilt in 90ms apart.

## Glass strip

```html
<div class="lm-strip" id="strip" tabindex="0" aria-label="Examples">
  <div class="lm-strip-track">
    <article class="lm-strip-card" aria-label="Goal"><div class="sl-glass">
      <div class="sl-glass-head" data-lm-at=".5">Goal title</div>
      <div class="sl-glass-grid">
        <div class="sl-stack">
          <p class="sl-tile sl-prompt" data-lm-at=".55">What to change</p>
          <div class="sl-pills">
            <span class="sl-tile sl-pill" data-lm-at=".61">Source</span>
            <span class="sl-tile sl-pill sl-pill-grow" data-lm-at=".67">
              <span class="lm-swap"><span data-lm-item>Idea</span>…</span>
              <span class="lm-swap sl-state" data-lm-at=".73" data-lm-as="pop"><span data-lm-item>Idea</span>…</span>
            </span>
          </div>
        </div>
        <div class="sl-tile sl-metric-tile" data-lm-at=".58">
          <span class="sl-label">Metric</span>
          <svg class="area" data-lm-at=".64" data-lm-as="wipe">…</svg>
          <span class="value" data-lm-at=".70">0.12</span>
          <span class="delta" data-lm-at=".75">−22%</span>
        </div>
      </div>
    </div></article>
    …
  </div>
</div>
```

```js
const strip = mountStrip(stripEl);
const tasks = sequence(stripEl, { interval: 950, onEnd: () => { strip.next(); tasks.reset(); } });
```

`data-lm-at` sets when each part starts in the 1.75s assembly, and `--lm-span` how long it takes. Use a `.sl-funnel` of bars (`--h` per bar, `data-lm-as="grow"`) in place of the area chart for counts. Four or five cards is right. Set the strip's height with `--lm-strip-height` (300px on desktop and 450px on phones in the specimen, where the pills stack).

## Chapters and panels

```html
<div class="sl-chapter" data-in-view="true">
  <div class="sl-chapter-copy" data-lm-rise>
    <div class="sl-chapter-side" aria-hidden="true"><span class="sl-chapter-dot"></span><svg class="sl-chapter-icon">…</svg></div>
    <div class="sl-chapter-text"><h2 class="sl-h2">Two short<br>lines</h2><p class="sl-body">Copy.</p></div>
  </div>
  <div class="sl-panel" data-lm-rise>…</div>
</div>
```

Add `data-flip` to both `.sl-chapter` and its `.sl-chapter-copy` to put the panel on the left. Alternate the sides. A panel holds one of these:

- **Rail.** `<ol class="sl-rail lm-rail">` of `<li data-lm-item>` items, each with `.lm-rail-dot`, `.lm-rail-line`, and a `.body` holding a `.sl-label` and a `.detail`. Drive it with `sequence(rail, { interval: 2400 })`.
- **Stage reel.** `.sl-stage-reel` with an `.lm-reel` of 40px icons above an `.lm-swap` of stage names, then a `.sl-split` of two actions. Drive it with `sequence(panel, { interval: 1400 })`.
- **Terminal.** `.sl-terminal` with `data-lm-rows`, one `<div>` per entry with `--lm-index`, a `<strong>` heading, and an `.lm-cursor` on the last line.

## Workflow cards

A `.sl-card` holding a `.sl-window` (with `.sl-window-chrome`: three `<i>` dots and an address in a `<span>`), or a `.sl-window .sl-window-term` with `data-lm-rows`. Under it go an `<h3>` with a 24px line icon, then a short paragraph. Lay three out in a row.

## Stack

`.sl-category` panels each hold a `.sl-caption` heading and `.sl-chip` items. Under them a `.sl-logobar` holds two `.lm-marquee` rows on either side of a caption. Give one track `data-direction="left"` and call `marquee(track)` on each. Use the user's real integration logos at 22px if they have the rights to show them, or neutral squares.

## Footer

```html
<footer class="sl-footer" id="footer">
  <div class="lm-horizon" aria-hidden="true"></div>
  <div class="sl-footer-mark"><span class="word">Name</span><span class="sl-tag">Preview</span></div>
  <div class="sl-footer-row">
    <p class="sl-caption">One line</p>
    <nav aria-label="Footer"><ul>…</ul><ul>…</ul></nav>
  </div>
</footer>
```

Call `scrollVars(footer)` so the horizon comes to full strength as the footer arrives.
