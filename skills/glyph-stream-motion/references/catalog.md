# Glyph stream motion catalog

Read the [film](https://x.com/i/status/2133571424124338343) at 30 fps on a 1920 × 1080 grid. Frame zero is the first image. Divide any frame number by 30 for seconds. The [demo](../assets/demo.html) draws frames 0–1079. The cut at 60 lasts one frame. Most other changes overlap.

The frame windows, alignments and bar displacements come from the decoded pictures. The camera angles, easing between samples, lighting, packet lengths and seeds are fits. The film gives no unique 3D rig or easing handles. [engine.js](../assets/engine.js) is one way to make those pictures move. The demo uses its own lettering, mark and script.

## Read the field in layers

Follow the dark blue cells as well as the green ones. Look at the difference between blue and green to find the backing, and between green and red to find the lit faces. Ignore white lettering in both passes. Mark a corner and two rows of characters, then advance one frame at a time. A moving boundary with upright characters means the shape moves through the grid. A horizontal rectangle whose center moves by the same vector for several frames is a traveling bar.

Keep the following properties separate.

- **Texture.** The screen grid has 132 columns at 14.55 px for the cubes and streamers, and 104 at 18.46 px for the rays. `ink` picks a five-by-five bitmap from a nine-pixel cell. Each address changes its symbol roughly every five frames with a stable random phase. Thin slashes, strokes and dots lead into N, O, R and # as the light rises.
- **Light.** Store one signed value per cell. Zero leaves the background clear, negative draws cobalt and positive draws mint. Use a noisy threshold to break up faces and seams. The demo runs from #102958 to #173886 in blue and from #345B54 to #80F4D8 in green on #011010. Reserve #FF5500 for the construction, caret, markers and bars.
- **Position.** Corners, squares, caret and bars have their own continuous pixel coordinates. Sample the projected faces on the character grid. Keep the letters upright and the bars horizontal throughout.
- **Time.** The tracks in `T` interpolate linearly between sampled positions. A dense group of keys records the acceleration and settle. Other soft ramps use `p = clamp((f − start) / (end − start), 0, 1)` and `p²(3 − 2p)`. Use discrete changes for stroke dropouts and characters.

## Follow the joins

| Frames | Seconds | What carries across | How to draw it |
| --- | --- | --- | --- |
| 0–59 | 0–1.97 | The end mark and rotating fans continue under blinking bars. | Advance the ray clock from 1080. Hold the opening bars at grid addresses, 2–5 cells wide and 16 px high. Change their visibility in short bursts. Adjacent frames 0 and 1 have 26 matching bar centers at rest. |
| 60–96 | 2.00–3.20 | The image clears to a caret at 60. The four corners enter at 61 and the construction starts at 63. | Start the upper left at (−28, 2), end at (68, 70). Build the ruler ticks from 68–81. Flicker whole strokes on and off on the schedule below. |
| 162–190 | 5.40–6.33 | Copy clears as the outer frame tightens and the construction grows behind it. | Move the frame inset from (68, 70) to (290, 258). Increase construction pitch from 313 to 400 px. Flash a few strokes red and thicken them to 5 px at 167–183. The apparent bounce comes from opposing motion. |
| 221–282 | 7.37–9.40 | The first scattered cells show through the grid before the corners open. | Bring up the field from 221–242. Release the corners at 261. Pitch reaches 495 at 265, 614 at 268, 741 at 270, 900 at 273 and 950 at 275. Clear type at 270. Lose the last orange stroke after 274. Top and bottom markers arrive at 272, side markers at 274. |
| 281–376 | 9.37–12.53 | The sparse field gathers at upper right, breaks into blue squares and catches light from the left. | Pull green toward (1490, 330) with a 680 × 240 px falloff through 318. Increase pitch to 24 px at 317, then ease down to 14.55 by 343. Group by ten-cell blocks from 305–340. Dim the first light over 321–339. Send a second pulse across the left from 354–383, peaking near 375. |
| 377–425 | 12.57–14.17 | The orange patch appears well before the corners chase it. | Fill a 10 × 10 tile over 377–381 at (526, 392). Clear the long line at 400. Start focus at 404. Keep x fixed and land y at 540. Pitch goes 14.55 → 18 → 25 → 32 → 35.8 px at 408, 413, 416, 419, 424. Scale the eight markers from 28 to 14 px. |
| 425–471 | 14.17–15.70 | The isolated tile changes from orange to mint in place. | Keep the dark neighbors attached to the same grid. Suppress stray cells behind the right-hand line. Move a threshold across the ten columns, first change at 451, last at 456. Hold the cell seeds. The brackets start opening at 466. |
| 472–506 | 15.73–16.87 | The tile recedes into blue blocks as new text arrives on the left. | Move its center past (about 619, 493) at 480 and (690, 383) at 488. Pitch drops through 32.5, 28, 21, 16 and 14.55 px at 478, 483, 488, 494 and 501. Sweep the flat projected shelves in from the right. Release the old tile cell by cell at 489–497. |
| 505–591 | 16.83–19.70 | Flat squares turn into a stack of open cubes. Light keeps moving while the turn holds. | Raise the upper and side faces together through 528. Keep the legs vertical. Hold the pose through 591, drifting the light across each face. See the projection below. |
| 591–610 | 19.70–20.33 | The stack turns back through a flat grid, swings past it and slips to the right. | Start deleting the two lines at 594 and about 598. Face the viewer squarely at 600. Swing to the other side at 602–606. Compress back to narrow strips at 609–610. Start closing the brackets at 604, before the turn is over. |
| 609–632 | 20.30–21.07 | Blue rows tilt, bright threads take over, and bars enter along the threads. | Shear from 609–616. Reveal threads from the right over 611–620. Drop the side markers at 610 and the remaining four at 614. Restore tick groups around 619–628. The first clearly visible orange bars arrive around 625 and reach full strength by 631. |
| 636–785 | 21.20–26.17 | The type moves across the stream. The same packets continue through the change. | Open space at left for the first caret. Move peak brightness from x 1410 to 497 over 705–736. Clear the left copy at 710 and place the next caret at 711. Move the gap ahead of the letters and keep the travel clock running. |
| 783–815 | 26.10–27.17 | The bars fade, the rulers detach, and rays open through the remaining threads. | Dissolve the letters over 785–791. At 788 shrink the corners inward and send the ruler ticks outward. Restore the two groups of markers at 793 and 797. Replace only the cells inside a growing disk from 797–806. The inner frame settles at 815. |
| 806–976 | 26.87–32.53 | The rays rotate under two centered statements. | Keep the same open frame and the same angular phase across the dissolve at 908–913. Bring up more of the rays from 955 onward. |
| 976–1079 | 32.53–35.97 | The last line disperses and the inner corners open around the mark. | Dissolve over 977–983. Reveal the mark in pieces starting at 985 with another arrival at 989. The demo reveals its four tiles at 985, 987, 989 and 992. Type the name from 992 at 24 characters/s. Settle the corners at 1014. Keep the outer ticks and markers pinned. |

## The frame is one drawing

Each corner has a horizontal arm, a 45° cut, and a vertical arm. Interpolate their endpoints with the frame bounds. The four corners never need to swap drawings. The two shapes that look like separate octagons in the last third are the shortened arms of this same frame.

| Pose | Upper left | Lower right | Cut | Arms, horizontal × vertical |
| --- | --- | --- | --- | --- |
| Wide construction and streamers | 68, 70 | 1852, 1010 | 73 | 458 × 308 |
| Tight construction | 290, 258 | 1630, 822 | 50 | 347 × 173 |
| Full brackets | 29, 40 | 1891, 1040 | 37 | 65 × 66 |
| Focus | 278, 285 | 774, 795 | 38 | 74 × 75 |
| Inner pair | 297, 352 | 1623, 728 | 46 | 172 × 77 |

The following samples are frame / fraction of travel. Read focus backward on the pullback. The full set is in `T`.

| Move | Samples |
| --- | --- |
| Build | 61/0, 64/.12, 67/.39, 70/.57, 75/.75, 82/.88, 96/1 |
| Squeeze | 162/0, 169/.06, 174/.375, 177/.66, 180/.86, 183/.955, 188/1 |
| Release | 261/0, 265/.16, 268/.36, 271/.70, 273/.86, 276/.945, 282/1 |
| Focus | 404/0, 408/.166, 411/.36, 413/.58, 415/.79, 418/.927, 424/1 |
| Pullback | 466/1, 472/.956, 478/.82, 482/.67, 486/.45, 491/.22, 495/.105, 500/.036, 506/0 |
| Close | 604/0, 609/.095, 613/.26, 615/.39, 618/.66, 621/.86, 625/.96, 632/1 |
| Inset | 788/0, 792/.11, 796/.29, 798/.435, 800/.63, 802/.79, 805/.91, 809/.965, 815/1 |
| Expand | 976/0, 979/.07, 982/.315, 985/.52, 990/.71, 994/.81, 1001/.92, 1014/1 |

Place the construction center at (960, 540). The circle radius is 2.5 times the pitch. Place the large grid lines on half multiples of the pitch. Use `PARTS` as an exposure sheet. The left box appears at 63, skips 66–67 and 71. The descending diagonal appears at 65, skips 68 and 73. The right box enters at 66, skips 69–70. The ascending diagonal starts at 68, skips 71–72. The circle appears at 69, vanishes at 71–73 and 76, then holds. The remaining runs arrive over 74–79 with shared losses at 80–81, 82–83 and 84–85. The grid is stable by 86. This irregular sequence is easier to reproduce with a list of missing frames than with per-frame noise.

At 788 the center ticks leave the frame. Reduce horizontal pitch from 31 to 14 px and vertical pitch from 33 to 18 px as the inset progresses. Settle the top and bottom rulers 51 px from the screen edge and the side rulers 42 px in. Keep their lengths breathing lightly on a seven-frame noise clock.

## Turn the squares into cubes

At 497 the front reads as a patchwork of square panels. At 515 rows already run in two directions. By 528 the lit tops and returns separate into a column with dark gaps. The same slopes recur lower down the frame. Vertical edges stay vertical and opposite rows look parallel. Upright characters fill and outline the facets. There is no continuous wire drawn around them. The small fragments farther right share the orientation of the larger stack.

Use an orthographic fit. Let `a` be yaw, `b` elevation and `s` twelve cell pitches, about 174.55 px when settled. Define the three projected unit steps in pixels, with screen y pointing down.

```text
X = s ( cos a, sin a sin b )
Y = s (     0,       cos b )
Z = s (−sin a, cos a sin b )
screen(u, v, z) = center + u X + v Y + z Z
```

At the hold the two slopes are about +0.47 and −0.67. These fitted angles give the turn its asymmetric timing. Interpolate in degrees between the keys.

| Frame | 505 | 509 | 512 | 516 | 521 | 528–591 | 595 | 597 | 599 | 600 | 602 | 604 | 606 | 608 | 610 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Yaw | 0 | 5 | 16 | 31 | 38 | 40 | 36 | 27 | 12 | 0 | −19 | −38 | −48 | −65 | −90 |
| Elevation | 0 | 4 | 13 | 26 | 32 | 34 | 30 | 21 | 9 | 0 | 18 | 32 | 30 | 13 | 0 |

1. Place a dark backing eight modules wide and six deep behind three lit modules across and two deep. Repeat levels every 2.22 units. Heights are 1.85 for the backing and 1.56 for the lit stack. Add a smaller one-unit patch 485 px to the right. Center the light near x 1229 in the hold. From 592–600, compress the spacing to 1.59 units, widen the lit region to 4.7 modules and slide it 105 px left. Reverse that compression over 601–607. Add a 460 px move to the right over 598–608 while the backing moves 114 px.
2. Project the top, front and side of each level. Invert each two-axis basis at the center of every covered screen cell. Skip a face when the determinant approaches zero. At 600 the top and side vanish edge-on and the front fills the grid without a flash. Switch the visible side as yaw changes sign.
3. Write intensity into the same array for all the faces. Leave gaps between levels, darken seams, leave some panels unlit and let the nearest faces cover the far ones. Modulate the light in face coordinates with three scales of noise weighted .6, .3 and .1. Multiply the top by 1.035, front by .89 and side by .76. Add .26 near the outer ridge. Hold the geometry still while those pools of light drift.
4. Render the array once with `ink`. This is what keeps the rows legible at 540 and lets the same grid become streamers. Inspect the dark layer at 610–613, where little mint remains.

## Draw a streamer that carries a bar

A broad wave would hide the motion here. The long axis is close to a straight line, about 23° uphill to the right. The sense of trailing comes from several moving, unevenly spaced threads, a long build in brightness, and a short leading edge.

**Start with the last rows of the stack.** Around x 1160, sample the cube buffer at `y + shear × (x − 1160)`. Use shear values 0, .10, .29 and .424 at 609, 611, 613 and 616. The outgoing highlights lose strength over 605–616. Mix in thread intensity with a smooth ramp of `(f − 609) / 6 − .86 × (1920 − x) / 1920`. The new field reaches the right edge first. Both fields occupy the same cells through the handoff. The fit preserves the direction of the rows without tracking each letter across the seam.

**Group the threads.** At x zero place families at y 323, 491, 660, 832, 1009, 1162, 1338 and 1510 px. Within each family add offsets 0, 22, 61 and 109 px. Each thread has its own speed and seed. In consecutive frames near 626–635, repeated orange shapes move by about (+18, −8), (+22, −9), (+32, −14) or (+45, −20) px. Use horizontal speeds of 18, 22, 32 and 46 px per frame. The different speeds let neighbors overtake one another.

```text
travel = x − speed × (f − 616)
bend   = 6 sin((travel + 175 × family) / 204) + 3 sin((travel + phase) / 96)
y      = base − .424 x + bend
```

**Taper along the direction of motion.** Use lengths of 560, 625, 690 and 755 px along x and a 295 px gap before each repeat. Wrap `travel − phase` by length plus gap. Rise smoothly from zero to full over the first 76% of the length, hold through 88%, then drop over the last 12%. Call this envelope `e`. Multiply half-widths [19, 14, 17, 11] by `.42 + .72e`. Fade from the spine to the edge and scale by `.14 + .86e`. Take the brightest overlapping thread. Fill the troughs with faint blue texture. The period is longer than the visible mint run.

**Ride the same path.** Place three potential bars per repeat at seeded positions between 38% and 94% of the length. Advance x by the thread speed and evaluate the same y function with a fixed offset within ±27 px. The bend then stays fixed under each rider. Keep the orange rectangles 13 px high and two to five pitches wide, about 29–73 px. Allow subpixel motion. Full-size source frames around 630–635 show roughly 80–90 distinct bars including dim ones, with overlaps and clipping at the edges.

**Expose the copy.** Bar opacity passes through 0, .23, .82 and 1 at 621, 624, 628 and 631. Fade back through 1, .83, .25 and 0 at 783, 785, 788 and 790. Apply a second gain based on distance from the moving bright group. Start clearing each new line 17 frames before its caret. Feather the outer 110 px around type, accounting for half the bar width. The remaining threads outlive the last bars by about half a second.

## Open the circle and return to the mark

Use a disk centered at (960, 540). Its radius passes through 0, 113, 235, 362, 641, 875 and 1160 px at 796, 797, 798, 799, 801, 803 and 806. Inside it draw the radial grid. Outside it keep the diagonal field moving. At 801 both directions are easy to see. A crossfade across the whole frame would lose that boundary.

The demo has 18 broken fans, half widths of 3–12°, and dim spokes every 11°. Leave the first 147 px clear. Bring up the rays over radii 182–560 px. Rotate clockwise by about .071° per frame and move the light pulses outward by 7 px per frame. Continue the angular phase into frame zero. The opening bars arrive on top of the existing pattern.

At the final mark, scale the pieces over 984–991 with `1 + 2.70158(p − 1)³ + 1.70158(p − 1)²`. Keep the center of the finished lockup fixed as the letters arrive. The example uses an 86 px mark, a 26 px gap and a 112 px word.

## Set the type clock

Use Geist 500 at 80 px, 73 px baseline spacing, −.022 em tracking and a 10 × 67 px caret. Measure the prefixes with the real font loaded. Center the finished lines for a steady start position. For a single growing phrase, recenter each visible prefix. Leave .09 seconds between lines. Keep the caret on during entry, hold it .45 seconds after the last letter and blink in half-second intervals.

These are the demo cues. The first character is the first sampled frame at or after the specified start time. Copy length and line breaks determine when the last letter appears.

| Beat | Caret | First character | Anchor | Characters/s | Clear |
| --- | --- | --- | --- | --- | --- |
| Claim | 60 | 69 | center 960 | 28 | cut 162 |
| Detail | 162 | 171 | center 960 | 30 | cut 270 |
| Introduction | 277 | 282 | center 960 | 26 | cut 318 |
| Growing phrase | 318 | 323 | moving center 960 | 22 | cut 400 |
| Focus | 402 | 408 | left 922 | 22 | cut 470 |
| Cube | 472 | 476 | left 160 | 27 | backspace 594 |
| First stream | 636 | 643 | left 195 | 28 | cut 710 |
| Second stream | 711 | 716 | right 1738 | 28 | dissolve 785 |
| Closing thought | 806 | 812 | center 960 | 26 | dissolve 908 |
| Availability | 913 | 916 | center 960 | 30 | dissolve 977 |

For deletion, remove 66 characters/s from the right of each line, staggering line starts by .13 seconds. For a dissolve, give each character a stable disappearance time within .2 seconds and retain its measured x position. Keep the preceding motion running across both clears. The [tests](../assets/engine.test.mjs) cover sampled corner positions, the turn through zero, the moving bend, the iris, retiming and direct seeks.
