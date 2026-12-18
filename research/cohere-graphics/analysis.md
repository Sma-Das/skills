# Graphics analysis

Measurements are from a 1920×1080, 30 fps, 36.03 s video. Frames were sampled at 1 fps (`fps-00.png` at t = 0 s through `fps-36.png` at t = 36 s). Colors and geometry below were read off those pixels. The field is so dark that a quick glance reads as black; the numbers do not.

## Canvas

| Property | Measured |
| --- | --- |
| Frame | 1920×1080, square pixels, 16:9 |
| Duration | 36.03 s, 30 fps, H.264 |
| Field | Flat. No gradient, vignette, grain, or texture. |
| Field color | Corner 30×30 mean RGB (0.5, 16.5, 13.5). Only two colors in that patch, standard deviation under 0.5 on each channel. Those two colors are compression neighbors of the same fill. |
| Working field token | `#01110E` |

A 5-bit quantize of a busy frame is about 75–85% that near-black green. Orange occupies roughly 1–3%. White type and HUD strokes occupy under 2%.

Margins are not a single inset. The construction grid is centered, and the HUD elements use their own insets (below). Negative space is the point: most of the frame stays the field color.

## Palette

| Token | Hex | How it was measured | Role |
| --- | --- | --- | --- |
| Field | `#01110E` | Mode of a corner patch: `#01110E` and `#011010` | Background. Never pure `#000000`. |
| Orange | `#FF5500` | Interior pixels of bars and squares. Modes cluster at `(255, 85, 0)`, `(254, 85, 0)`, `(252, 86, 0)`. An isolated caret on an empty frame was `#FF5604` / `#FE5503`. | The only saturated color. |
| White | `#FFFFFF` | Text and HUD cores at `(255, 255, 255)` and `(252, 253, 253)` | Type, brackets, frames, ticks. |
| Mint | `#8FC4B8` | Bright glyph buckets `#84C0B4`, `#90C0B4`, `#84B4A8` | Foreground bitmap glyphs inside clumps. |
| Silver | `#A9C0C0` | Brightest glyph buckets `#A0B0B0`, `#B0C0C0` | A minority of glyphs at the core of a clump. |
| Mint dim | `#1F4C44` | Mid glyph buckets `#245448`, `#306C60`, `#183024` | Edge of a clump. |
| Blue | `#16324F` | Dark blue buckets around `#001030`–`#103050`, lifted slightly because compression crushes them into the field | Sparse glyphs everywhere, including the gaps. |

Hue of the orange is 20° at full saturation (R 255, G 85, B 0). It is hotter than a typical amber and cooler than a pure red. There is no second orange. Darker oranges in a histogram (`#D43F00` and similar) are the same `#FF5500` antialiased against `#01110E`.

Do not add glow, gradient, or a tinted glass panel. The orange is a flat fill.

## Typography

The face is a bold neo-grotesque: high x-height, round bowls, open `C`, horizontal `e` bar, no serifs. A specific commercial family could not be named from the pixels. Closest free substitutes are **Geist** or **Inter** (weight 700 for sentences, 800 for a single display line). **Noto Sans Bold** is what the reference script uses; its cap height is 0.714 em and its x-height is 0.76 of the cap, a little taller than the source.

Measured on the three-line centered sentence (t = 4 s):

| Metric | Pixels at 1920 | Ratio |
| --- | --- | --- |
| Cap height | 57 (ink from y 436 to y 493) | 0.0297 of width |
| x-height | ~41 | 0.72 of cap height |
| Ascender over x-height | ~16 | |
| Descender | ~16 | |
| Baseline to baseline | 73, then 74 | 1.28 × cap height, about 0.90–0.92 em |
| Block center | x 951.5, y 545.5 | Canvas center is (960, 540) |

Tracking is slightly tight, about −0.02 em. It is not touching. Alignment on statement cards is centered. A later card sets the same face flush left, with the block in the left third and the first baseline near vertical center.

The single display line (the large wordmark-scale line at t = 0) has a cap height of about 88 px, which is 0.046 of the width, and it is heavier than the sentence. The reference script uses one weight (700) at the sentence size. For a display line, use weight 800 at 0.046 of the width and do not invent a symbol to sit beside it.

Case is sentence case for multi-line statements. Some cards are a single line in sentence case. Nothing is all-caps, and the headline is not monospaced.

The orange caret is part of the type, not a UI chrome afterthought. On the empty beat at t = 2 s it is a 10×68 px bar (`#FF5500`) sitting left of center while it travels. Beside finished type it is about 10 px wide (0.0052 of the width) and about 1.15× the cap height, with a gap of roughly 0.06 em after the last glyph. It does not blink in the 1 fps samples. It is the character that ends the line.

## Construction grid (statement cards)

Taken from the orange pixels at t = 4 s.

The grid is square in pixels. Spacing is 313 px, which is 0.163 of the width. Lines sit on half-cell offsets from the center, so the center of the frame is the center of a cell, not a line.

Vertical line centers: 178, 489, 803, 1116, 1429, 1742.
Horizontal line centers: 70, 383, 696, 1009.
Deltas are 312–314. Stroke is about 2 px including a little antialiasing (bands of 2–4 px).

The circle is a true circle, not an ellipse. Radius median is 783 px across eight angle bins (782–784). That is 2.50 × 313. Center is about (958, 539). On 16:9 the circle is cropped by the top and bottom (half-height is 540, radius is 783) and clears the left and right edges by about 177 px. It passes through the outermost vertical grid lines.

Diagonals: at t = 4 s the only full diagonals are the two that pass through the center (an X). Pixel counts on those two lines were 403 and 465. Other diagonal intercepts had 3–15 pixels, which is noise. At t = 7 s the same X is still dominant (about 670 pixels each) and short extra diagonal segments appear in the outer cells (about 20–70 pixels each, roughly 80 px of stroke). Those are corner fragments, not a second lattice. A render that puts an X in every cell is wrong.

## HUD geometry

**Chamfered corner bracket** (t = 10 s, top-left). Stroke core is 3 px. The corner is a 45° cut, not a radius.

| Part | At 1920×1080 |
| --- | --- |
| Inset from left | 28 px (0.0146 of width) |
| Inset from top | 38 px (0.035 of height) |
| Horizontal arm | ~65 px, along y 38–41 |
| Vertical arm | ~65 px, along x 28–30, from y 77 to y 142 |
| Chamfer | 34 px in x and 34 px in y (y 42 at x ~64 down to y 76 at x ~30) |

All four corners use the same bracket, mirrored.

**Orange squares** (t = 10 s). Eight of them, 26×26 px (a few measure 27×28 from antialiasing). Fill is the same `#FF5500`. No radius.

| Pair | Position |
| --- | --- |
| Left and right edges | x = 28 from the edge. Vertical centers are 177 px above and below mid-height. |
| Top and bottom edges | y = 40 from the edge. Horizontal centers are 632 px left and right of mid-width. |

**White frame** (closed state, t = 7 s). A chamfered rectangle, not a rounded one.

| Edge | Position | Ratio |
| --- | --- | --- |
| Left | x ≈ 292 | 0.152 of width |
| Right | x ≈ 1628 | 0.848 of width |
| Top | y ≈ 258 | 0.239 of height |
| Bottom | y ≈ 822 | 0.761 of height |
| Corner cut | ~50 px in x, ~42 px in y | Treat as a 45° cut of 54 px at width 1920 |
| Stroke | ~2 px | |

**Ticks.** Pitch averages 23.4 px (samples 23.0–24.0) along the top edge. Stroke is about 2 px. Lengths are not equal. A run of them measured 10, 12, 18, 10, 8, 10, 12, 20 px. They point inward from the frame. At the start of a statement card (t = 3 s) only the top and bottom rules and the corner cuts are drawn; the side strokes fill in over the next second.

## Bitmap field

Glyphs are a bitmap, not vector type. On a dense patch the ink rows are 10 px tall and the row pitch alternates 18 and 19 px, so the cell is 19 px and the glyph sits at the top of the cell with about 9 px of gap under it. Column centers of neighboring glyphs often fall 16–17 px apart. At width 1920, use an 19×19 px cell.

The alphabet actually visible is small: `0 N R H O # / \ | +` and a few dots and dashes. It is not Matrix-style katakana, and it is not a dump of source code. Glyphs are hard-edged at the source and only look soft because of video compression.

They clump. A few blobs hold the bright mint and silver glyphs. Between blobs the field is almost empty except for a sparse dim-blue layer (on the order of a few percent of cells). Bright glyphs do not cover the frame. On a typical matrix frame the field color is still ~80% of the pixels.

**Orange bars** share that row pitch. Height is 14–16 px (one sample 16 px tall and 72 px wide, about four cells). Ends are square. They are flat `#FF5500`. Their horizontal positions walk from row to row, so a group of bars reads as a diagonal stream or a wave, not as scattered confetti. Some frames show two or three streams at once. Bars are slightly taller than the 10 px glyph ink and slightly shorter than the 19 px cell.

## Motion

Sampled at 1 fps, so easing curves inside a single second were not measured. What is solid:

- Cards cut. They do not crossfade as a stack. Around t = 2 s the frame goes to the empty field and a single caret for about a second.
- Type writes on at roughly 12–20 characters per second. Evidence: at t = 6 s the line is a short prefix; at t = 7 s the sentence is complete. At t = 16 s a new line has two characters; at t = 18 s the sentence is complete. The caret stays at the end of the written text.
- A statement card draws its frame in pieces (rules and corners first, sides after) while the type is still writing.
- The bitmap field is alive: glyph placement changes between seconds, while the clumps stay put.
- Orange bars shift along their streams between seconds. The motion reads as a constant slide, not a bounce.
- HUD brackets and squares hold still for the whole card.
- One transition (t = 9 s) is a full-width orange rule sweeping vertically through an otherwise sparse frame, with the tick rulers and brackets already in place.
- Cards hold for about 2–4 seconds after the line finishes, then cut.

## What makes it recognizable

1. The field is `#01110E`, flat, and mostly empty. Pure black, navy, or a gray gradient breaks it.
2. One orange, `#FF5500`, used only as flat geometry: row-bars, 26 px squares, a caret, and 2 px construction lines. A second accent, a gradient, or a glow breaks it.
3. Bitmap glyphs in mint and dim blue, clumped, on a ~19 px grid, with the orange bars walking in diagonals on that same grid.
4. White bold grotesque, cap height about 3% of the width, leading near 0.92 em, and an orange caret instead of a period or a blinking beam.
5. Chamfered HUD drawing: 45° corner cuts, a tick ruler whose marks are not all the same length, and a square grid whose circle has radius exactly 2.5 cells, with a single X through the center.

## Frame notes

`fps-NN` is the frame at about t = NN seconds. Notes for seconds that were not opened say so, and only report the measured difference from the previous second.

| Frame | Note |
| --- | --- |
| fps-00 | Display-scale white wordmark centered on a matrix field. Orange bars already form loose horizontal dashes across the clumps. No brackets yet. |
| fps-01 | Same card. Bars have shifted. Difference from fps-00 is 8.4 per channel, so the field is moving, not a held still. |
| fps-02 | Almost empty field. One caret, 10×68 px, bbox origin (718, 426), center (722.5, 459.5). Not at the canvas center. This is a transition beat. |
| fps-03 | Statement card, early. Orange grid and circle are in. White top and bottom rules and corner cuts are in; the side strokes are not closed yet. Two lines of type, still writing, caret mid-word. |
| fps-04 | Same card, sentence finished, three centered lines, caret after the last word. This is the frame the grid, circle, and type metrics come from. |
| fps-05 | Not opened. Difference from fps-04 is 1.2, so the same card is holding. |
| fps-06 | New statement card. Closed white chamfered frame, orange grid behind it, one line still writing (`for secure` plus caret). |
| fps-07 | Same card, three lines finished. Extra short corner diagonals are present. Tick pitch was measured here. |
| fps-08 | Not opened. Difference from fps-07 is 0.9. Same card, holding. |
| fps-09 | Transition. A full-width orange horizontal rule, tick rulers top and bottom, corner brackets, sparse glyphs. The previous frame's type is gone. |
| fps-10 | Matrix card. One centered line, caret, four brackets, eight squares. Glyphs are sparse except for small clumps. |
| fps-11 | Not opened. Difference 3.0. Same family of card; glyphs or the caret have moved. |
| fps-12 | Same HUD. A longer centered line, still writing, caret before the last word. Clumps are larger, with a dim blue layer in the gaps. |
| fps-13 | Line finished. One clump is drawn in orange glyphs instead of mint. Squares and brackets unchanged. |
| fps-14 | Not opened. Difference 5.1. Late in that card or the start of the cut. |
| fps-15 | Not opened. Difference 3.0 from fps-14. |
| fps-16 | New card, early. A small bracket-box around a mint block near center, a tall glyph column on the right, two words still writing at the left. |
| fps-17 | Not opened. Difference 6.8. Consistent with the line still writing. |
| fps-18 | Line finished, two lines, flush left over a continent-shaped mint clump. Brackets and squares at the edges. |
| fps-19 | Not opened. Difference 4.0. Same card. |
| fps-20 | Same card, but the left line is a shorter prefix again (a cut or a second phrase). Large mint clumps on the right, blue field on the left. |
| fps-21 | New card. Full chamfered white frame, tick rulers, dense orange bars in diagonal waves, no type yet. |
| fps-22 | Not opened. Difference 11.0. Bars are traveling; type may be starting. |
| fps-23 | Not opened. Difference 10.9. |
| fps-24 | Same frame, type just starting (a few letters and the caret) in the center. |
| fps-25 | Two centered lines, still writing. Bars form clear diagonal streams over the glyph field. |
| fps-26 | Not opened. Difference 10.1. Bars still moving on that card. |
| fps-27 | Cut to a matrix HUD card. Type has barely started (two letters and a caret). Side brackets, top and bottom tick rulers, eight squares. |
| fps-28 | Not opened. Difference 7.3. Type is writing. |
| fps-29 | Not opened. Difference 5.4. |
| fps-30 | Not opened. Difference 4.2. |
| fps-31 | Two centered lines, second line still writing. Same HUD as fps-27. |
| fps-32 | Not opened. Difference 5.6. |
| fps-33 | Type has cleared. An orange rounded symbol sits left of center with no wordmark yet. HUD remains. The symbol is a logo and is not part of the style to reproduce. |
| fps-34 | End card. Display-scale white wordmark centered, symbol to its left, matrix field, squares, brackets, tick rulers. |
| fps-35 | Not opened. Difference 4.2. Same end card; the field is still alive. |
| fps-36 | Same end card, held. Last frame. |

## Uncertainties

- The commercial type family is not identified. Metrics and the free substitutes above are the usable result.
- Easing inside a second was not measured. The source is 30 fps; the sample is 1 fps. `ffmpeg` was not installed, so frames were extracted with GStreamer.
- Dim blue glyph values are the least reliable. Compression pushes them toward the field. Mint, white, orange, and the field itself are solid.
- The caret's height is not one constant. The empty-beat caret is 68 px; the caret beside body type is about 1.15× the cap.
- Tick lengths modulate, and the pattern in the recipe is a simplification of one measured run, not a decoded sequence.
- The orange symbol beside the display line is a logo. It was not reconstructed.
