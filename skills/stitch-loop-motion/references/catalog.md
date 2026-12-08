# Motion catalog

Every value below was read from the stylesheet and scripts behind stitch.google.com/loop (the page loads its content in an iframe from a Google App Engine host). Names in `code` are this skill's attributes, classes, and functions.

## Curves

| Token | Value | Used for |
| --- | --- | --- |
| `--lm-ease-enter` | `cubic-bezier(.16,1,.3,1)` | Every arrival: hero parts, headers, cards, the header dock |
| `--lm-ease-glide` | `cubic-bezier(.22,1,.36,1)` | Strip slides and scale swaps, assembly windows, chart draws, card expansion |
| `--lm-ease-press` | `cubic-bezier(.2,0,0,1)` | Button lift and press |
| `--lm-ease-orbit` | `cubic-bezier(.48,.21,.52,.79)` | The comet, its ribbon, and the glow, applied to each half lap |
| `--lm-ease-reel` | `cubic-bezier(.68,-.55,.27,1.55)` | Icon reels (0.48s) and the stage reel (0.56s) |
| `--lm-ease-pop` | `cubic-bezier(.34,1.56,.64,1)` | Chart endpoint dots |

The orbit curve has a slope of 0.45 at each end and 1.5 through the middle. The comet slows at the two far ends of the track and is fastest at the crossing.

## Orbit

| Part | Value |
| --- | --- |
| Period | 3.1s, linear iteration, the curve applied at 0–50% and 50–100% |
| Track | `figureEight()`: rings of r 133.3 centred 284.4 apart in a 552 × 269 box; the track leaves each ring 32.1° above the centre line; crossing handles 0.405 r |
| Glow track | The same centres at r 116 (0.87 r) |
| Glow | Stroke 78 (0.29 of the box's short side), dash 28 of 100, `blur(34px)`, opacity 0.44, gradient `#5ff2df` → `#04cffe` 38% → `#6b5bff` 72% → `#d2a8ff` |
| Ribbon gradient | `#04cffe` → `#4f44e1` 48% → `#b47cff`, across the box diagonal |
| Arc layer | 26 dashes of 1–26% of the track; width 2.5 → 0.35; head opacity 0.96; falloff power 2.35; blur 0.55 |
| Bloom layer | 13 dashes (odd steps) of 2–26%; width 9 → 2.2; head opacity 0.36; power 2.1; blur 3.6 |
| Width falloff | `head + (tail − head) · d^0.85`, where d runs 0 at the head to 1 at the tail |
| Opacity falloff | Each layer's opacity is chosen so the stack composites to `headOpacity · (1 − 0.92 d)^power` |
| Comet | Head r 3.6 in the ink colour; halo r 11.5, radial `#04cffe` 56% → `#3e79f5` 34% → `#4f44e1` 14% → `#8b63f6` 4% → 0 |
| Checkpoint aura | r 24 (inner points 20), 0.85 → 0 opacity and 0.5 → 1.25 scale over the first 24% of the lap |
| Checkpoint ring | r 5 (inner 4.5), stroke 1.2, 0.92 → 0 and 0.65 → 2.8 scale over 26% |
| Checkpoint dot | r 3.2; 1.65 scale at arrival, 1 by 12%, 0.9 scale at 0.45 opacity from 30% to 95%, then swelling back |
| Checkpoint timing | Left 0s, inner right 0.88s, right 1.55s, inner left 2.43s into the lap |
| Stage labels | Opacity 0.6 → 1 and scale 1 → 1.06 from 0–14% of the lap after arrival, back by 30%, swelling again from 92% |
| Lite mode | WebKit Safari: arc on even steps (13), bloom on steps 1, 5, 9 … 25 (7), CSS blur on the layer instead of SVG filters |
| Entrance | Glow and system: opacity 0 → 1 and scale 0.94 → 1 over 0.86s at 0.66s |
| Scroll | The stage shrinks by `progress · 8%` as the hero scrolls away |

## Hero entrance

All of these use `--lm-ease-enter` with `animation-fill-mode: both`.

| Part | Delay | Duration | From |
| --- | --- | --- | --- |
| Header dock, start and end | 40ms, 100ms | 0.68s | `translateY(-16px) scale(.95)`, transparent |
| Eyebrow | 60ms | 0.74s | 18px down, transparent |
| Title | 160ms | 0.82s | 18px down |
| Lede | 240ms | 0.78s | 18px down |
| First, second button | 280ms, 370ms | 0.74s | 18px down |
| Descriptor | 350ms | 0.76s | 18px down |
| Left glyph | 460ms | 0.9s | `translate(-72px, 16px) rotate(-4deg)`, origin left |
| Centre glyphs | 560ms | 0.9s | `translateY(24px) scale(.9)` |
| Right glyph | 660ms | 0.9s | `translate(72px, 16px) rotate(4deg)`, origin right |
| Orbit | 660ms | 0.86s | `scale(.94)` |

## Scroll reveals

| Element | Motion |
| --- | --- |
| In view | At least 12–25% visible, and at least min(36px, 35% of the height), inside the viewport minus its bottom 8% |
| Section header | Opacity and `translateY(22–28px)` over 0.64s |
| Card | `perspective(900px) translateY(34px) rotateX(6deg) scale(.96)` over 0.72s; delay `index · 90ms` |
| Bars | `scaleY(.15)` over 0.62s glide plus opacity over 0.48s; delay `0.14s + index · 34ms`, counting each bar within its chart |
| Muted line, accent line | Dash offset over 0.38s at 80ms, then 0.44s at 0.32s |
| Endpoint dot | Scale 0 → 1 over 0.3s pop at 0.62s |
| Value marker | 8px drop and fade over 0.36s at 0.46s |
| Columns | `scaleY(0)` over 0.52s glide, delay `0.1s + index · 65ms` |
| Area under a line | Opacity over 0.48s at 0.36s |
| Gauge arc | Dash offset over 1.15s glide |

## Expanding row

| Part | Value |
| --- | --- |
| Trigger | One open card at a time. Pointer entry or focus opens a card; leaving or blurring it closes it if it is still the open one, so moving across the row hands the space straight over. Wide screens only (860px and up) |
| Widths | Flex grow 378 at rest, 716 expanded, 200 for each sibling (three cards; 600 and 180 for two). Flex grow and basis over 0.52s glide, padding over 0.42s glide |
| Siblings | Padding narrows from `clamp(16px, 2vw, 24px)` to `clamp(14px, 1.6vw, 24px)`. Title and label scale to 0.8125 from the top left over 0.52s glide. Description fades out over 0.18s |
| Copy column | Fixed at `clamp(156px, 18vw, 250px)` (three cards) or `clamp(210px, 24vw, 340px)` (two), so nothing reflows |
| Descriptions | The resting copy is fixed to the resting card's width and fades out over 0.18s. The expanded copy, set to the column's width, fades in over 0.24s at 60ms |
| Chart | Opacity over 0.32s at 90ms, sliding from 14px over 0.46s glide at 60ms. Visibility flips after the fade |
| Chart draw | Line chart: comparison line 0.38s at 80ms, accent line 0.44s at 0.32s, endpoint pop 0.3s at 0.62s, marker drop 0.32s (0.36s travel) at 0.46s. Goal chart (`data-lm-chart="goal"`): 0.36s at 80ms, 0.46s at 0.3s, area 0.48s at 0.36s, pop at 0.6s, marker at 0.42s. Columns: 0.52s at `0.1s + index · 65ms`. It replays on every expansion |
| Phones | Cards stack, the chart sits under the copy (440px wide at most) and draws when the card arrives |

## Sequences

| Element | Motion |
| --- | --- |
| Task states | 950ms per state; the last state holds 500ms longer, then the strip moves on |
| Icon reel | Steps of 18px over 0.48s reel curve; jumps back without travel |
| Stage reel | Steps of 64px over 0.56s reel curve |
| Labels | Cross-fade over 0.28s |
| Spinning icon | 2.2s linear turn; a pulsing icon scales to 1.08 over 1.6s |
| Rail step | 2.4s; the line fills `scaleY(0 → 1)` linearly; the active dot breathes a 4px ring over 1.6s |
| Rail text | Colour change over 0.32s |
| Rows | 6px rise over 0.56s glide, `index · 90ms + 0.12s` |
| Terminal lines | 6px rise over 0.54s, `index · 0.11s + 80ms`; cursor blinks `steps(2, start)` over 1.05s |

## Morphing strip

| Part | Value |
| --- | --- |
| Card | `clamp(640px, 68.5vw, 987px)` wide, 267px tall, 30px apart; phones `min(100vw − 56px, 460px)`, 12px apart |
| Edges | Mask fades the first and last 4% of the strip |
| Neighbours | Scale 0.95; contents at 0.48–0.56 opacity; hover lifts them to scale 0.968 and 0.78–0.84 over 0.28s |
| Change | Track slide, outgoing scale-down, and incoming scale-up together over 0.72s glide; phase returns to idle after 760ms |
| Swipe | Over 36px, and more horizontal than vertical |
| Assembly | One 1.75s timeline. Windows: background .47–.74, header .50–.76, gauge .53–.90, prompt .55–.80, metric card .58–.80, source .61–.85, second source .64–.88, action .67–.91, metric label .64–.86, chart .64–.98, bars .66–.96, value .70–.94, delta .75–.98, badge .73–.95. Rises are 12–16px (6px and scale 0.92 for the badge); the chart wipes in from the left while unflattening from `scaleY(.18)`; bars grow from `scaleY(.08)` |

## Chrome

| Element | Motion |
| --- | --- |
| Dock | At the top, padding 44px 48px 28px and no fill. Scrolled, padding 14px 26px 9px and a drop of 10–14px, with a frosted fill. Padding animates over 0.38s, transform 0.28s, opacity 0.26s, colours 0.32s. Hiding uses `translateY(-18px) scale(.96)` over 0.24s |
| Glow button | Lifts 1.5px on hover; settles to 98.5% on press; the inner glow fades in over 0.24s and its rim brightens 6% |
| Medium and high emphasis buttons | Opacity to 0.86–0.88 on hover |
| Marquee | Two rows, 15s linear, opposite directions, paused on hover |
| Horizon | 6s `brightness(1 → 1.04) saturate(1.02 → 1.1)`; opacity `0.88 + enter · 0.12` |
| Mobile dots | Active dot widens to 36px over 0.32s; its fill tracks the reel over 0.48s |

## Reduced motion

The source sets every animation and transition to 0.01ms and one iteration, turns off the stage shrink, and marks every element as in view. This skill does the same per element. It also builds the orbit still, with the comet parked, and shows each sequence's last state.

## No scripts

Elements marked `data-in-view="true"` in the HTML stay visible. Under `@media (scripting: none)`, each swap shows its first state to match the reel, the strip becomes a row of full-size cards that scrolls and snaps, and the marquee stands still.
