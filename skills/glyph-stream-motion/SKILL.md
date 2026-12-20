---
name: glyph-stream-motion
description: "Build a product launch film or animated title sequence from a field of characters: typed copy with an orange caret, flickering construction lines, tracking brackets, tiles that turn into 3D glyph cubes, tapered diagonal streamers with moving bars, and a radial reveal. Includes a seekable Canvas engine, original demo, and frame-by-frame timing catalog. Use when the user wants a typographic launch video, a kinetic-type intro, or a story told in short typed lines that break apart into glyphs. Not for interface transitions (use hairline-motion or stitch-loop-motion)."
---

# Glyph stream motion

Use this for a product story told in short lines of type. Give the eye one thing to follow across each change of copy. A bracket closes around a patch of characters. That patch changes color, shrinks, and falls into a grid. The grid turns in depth. Its rows tip up and run across the screen.

Open the [demo](assets/demo.html) from disk. Space pauses it. Use the scrubber or focus it and press the arrow keys to step through the turn at frames 591–620. The [catalog](references/catalog.md) gives the timing, geometry and easing for the whole film, measured from the [reference](https://x.com/i/status/2133571424124338343). The [filmstrip](assets/filmstrip.png) shows the original Lattice example.

## Plan the copy first

Write one thought per beat. Give a long thought two lines with a deliberate break. Leave a hold after typing so the viewer can read the whole line before anything clears. At 28 characters a second, a 42-character line takes about 1.5 seconds to type. Aim for another half second at rest.

Use the center for the opening claim. Move the copy right while the brackets pick out the tile on the left. Type on the left as the cubes rise on the right. Switch sides once during the streamers. Bring the last thought back to the center as the circle opens. Keep the final name short and replace the four-tile mark in `drawMark` with your own artwork.

## Carry the motion through the edit

- Keep the same four corners. Change their reach, cut and position together. Let the rulers come free as the corners shrink around the last two lines.
- Give the focused patch a stable cell address. Scale its pitch, then move its center into the next grid. A second scatter of random characters breaks the connection.
- Project the faces of the cubes. Sample their light and shadow on a flat screen grid so even the letters on the sloped faces stay upright. Show dark shelves behind the bright ones.
- Let the stack turn through a flat view, tip the other way, then shear the rows into threads. Group threads by slope and vary the speed within a group. Travel along each thread with a bright horizontal bar. Hold the bar level as it climbs.
- Cut a soft opening in the characters and bars before the caret arrives. Keep the field moving behind it. Use the same opening for the final mark and the first frame of the next loop.

## Make your own cut

Copy [demo.html](assets/demo.html), [engine.js](assets/engine.js) and the sibling `fonts` directory together. Keep the [font license](assets/fonts/OFL.txt). The film uses a 1920 × 1080 canvas. Scale it with CSS. In the demo, replace the call to `Promo.init` with your edit. This example takes the turn and the first stretch of streamers and runs them for eight seconds.

```js
const duration = await Promo.init(cv, {
  product: "Ember",
  timeline: [[0, 472], [4, 592], [5, 622], [8, 710]],
  text: [
    { lines: ["Your tools,", "in one place."], align: "left", x: 160,
      caret: 472/30, t0: 476/30, cps: 26, clear: ["backspace", 594/30] },
    { lines: ["Follow the work", "as it happens."], align: "left", x: 195,
      caret: 636/30, t0: 643/30, cps: 28, clear: ["instant", 710/30] },
  ],
});
```

- Each timeline key pairs **output seconds** with a **frame in the 36-second design**. Start at zero seconds. Put time on the holds and keep the fast turn near its original speed. Repeating a frame freezes the whole scene. Decreasing the frame number reverses it.
- Cue times are seconds on the design clock, before retiming. Keep cues in order. `caret` shows the cursor, `t0` types the first letter, and `cps` controls the typing rate. Use `left`, `right` or `center` for a fixed alignment. Use `typing` to recenter the line with each character. Clear with `instant`, `backspace` or `dissolve`.
- For the full sequence, start with `structuredClone(Promo.text)` and replace each cue's lines. Supply your own `product` for the lockups. Omitting `text` uses the demo script with the product name changed. The engine draws one canvas at a time.
- To export, load the demo with `?capture=1`, wait for `window.ready`, then call `Promo.renderAt(i / Promo.FPS)` before reading the canvas. Capture frames from zero through `Math.ceil(duration * Promo.FPS) - 1`. Capture mode leaves playback off. The demo also starts paused when the viewer prefers reduced motion.

Check the tightest copy against the moving corners at full size. Watch once at speed, then step across each join in both directions. If the texture jumps, check the grid origin, the clock and the seed before adding a fade.
