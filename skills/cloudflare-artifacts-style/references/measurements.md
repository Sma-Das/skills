# Artifacts layout and interaction measurements

Measured on the [Artifacts SDK landing page](https://artifacts.cloudflare.app/) in a browser, December 2026. These are CSS pixels and timings from that page. The specimen is an independent implementation with different content, font fallbacks and simplified demos.

## Grid

Start the paper at the top of the page. Place the first vertical line of the content frame at `floor(available width / 2) − 16 × columns`. Use the available width inside the scrollbar. Tile lines to both sides, including the outer margins. Fill each panel from one pixel after its starting line up to its ending line. A block spanning `c` columns and `r` rows occupies `(32c − 1) × (32r − 1)`. The adjacent block shares that last line. Recompute the origin after resizing.

| Viewport width | Columns | Inner width | Feature layout |
| --- | ---: | ---: | --- |
| 1344 and up | 40 | 1279 | Asymmetric |
| 1280–1343 | 38 | 1215 | Asymmetric |
| 1152–1279 | 34 | 1087 | Two columns |
| 1024–1151 | 30 | 959 | Two columns |
| 896–1023 | 26 | 831 | Two columns |
| 768–895 | 22 | 703 | Two columns |
| 720–767 | 20 | 639 | Two columns |
| 480–719 | 13 | 415 | Stack |
| 384–479 | 11 | 351 | Stack |
| Up to 383 | 10 | 319 | Stack |

Clamp to the available width on especially small screens. Odd column counts shift the paper half a cell. A centred badge spanning four cells on a 40-column sheet needs five on an 11-column sheet to keep its edges on the rules.

### First screen

| Element | Desktop y | Desktop w × h | 390px viewport y | Phone w × h |
| --- | ---: | --- | ---: | --- |
| Navigation | 33 | 1343 × 31 at 1440 | 33 | 351 × 31 |
| Product label | 129 | 127 × 31 | 129 | 159 × 31 |
| Headline | 193 | 639 × 63 | 193 | 351 × 95 |
| Explanation | 257 | 639 × 63 | 289 | 351 × 127 |
| Commands | 353 | 639 × 127 | 449 | 351 × 127 |
| Primary action | 513 | 383 × 63 | 609 | 351 × 63 |
| Feature label | 705 | 255 × 31 | 801 | 255 × 31 |

The measurements assume one desktop headline line and two on a phone. Let real copy add whole rows. With system fonts, check line breaks visually. A non-wrapping display face can easily overrun a 639px box. For translated copy or larger accessibility text, allow the box to grow.

### Colour and type

| Role | Reference values |
| --- | --- |
| Page, rule, pointer trail | `#fdfdfd`, `#ebebeb`, `#f7f7f7` |
| Heading, paragraph, nav | `#292929`, `#707070`, `#adadad` |
| Terminal, divider, label, command | `#1f1f1f`, `#383838`, `#8f8f8f`, white |
| Prompt and setup fill | `#f46021` |
| Badge fill, dashed line, ink | `#d8f7ff`, `#38c5f6`, `#1f72ff` |
| Live frame, setup frame, code surface | `#1f72ff`, `#1f1f1f`, `#262626` |
| Closing illustration grounds | `#c1e4d9`, `#f7f7f7`, `#c3f0ff` |

The source stayed light under a dark system preference. Preserve the dark terminal and footer against the paper. The original nav on paper measures 2.21:1, white on orange 3.21:1, and blue on the cyan badge 3.80:1. Keep the reference hues for decoration and choose stronger text or fill colours for controls. The same bright orange works well for the terminal prompt at 5.13:1 on charcoal.

| Role | Desktop size / line | Weight | Tracking | Phone adjustment |
| --- | --- | ---: | --- | --- |
| Headline | 55 / 64 | 500 | −.03em | 40 / 40 |
| Demo heading | 36 / 64 | 500 | −.03em | 28 / 32 |
| Intro / primary action | 17 / 24 | 300 / 500 | −.02em | Intro 16 / 24 |
| Feature title | 20 / 24 | 500 | −.02em | Keep |
| Feature explanation | 15 / 22 | 300 | −.02em | Keep |
| Navigation / section label | 13 / 31 mono | 400 | +.01em | Menu rows 63px high |
| Badge / command | 13 / 31 or 20 mono | 400 | −.02em | Command label 11 / 16 |

The site specifies STK Bureau Sans and Paper Mono. Use project fonts with similar widths or system fallbacks. No font files from the site are required.

## Below the fold

- Open the board with a single line of uppercase mono text. Use square cells with 1px seams. In the wide layout the three inner row heights are 319, 351 and 319. The first row splits 26 + 14 columns. Below it the left 13 span both rows, the middle 16 and right 11 share the second row, and the last panel spans 27. At 38 columns use 25 + 13, then 12 + 15 + 11 and a last span of 26.
- For two columns put the first two examples side by side, let the left tree span two rows beside the diff and action, then span both columns with the preview. On a phone keep the reading order and stack all six.
- Inside each panel use 32px insets. A sample resource card is 200 × 167 with a 14px radius, a 1px outline and the shadow `0 1px 2px #0000000d, 0 12px 24px -14px #00000047`. Clip the trailing card or window to imply continuation. Keep interactive controls reachable.
- After a 64px gap, centre the demo introduction and join a 383 × 32 tab strip to the frame. The two outer shoulders are 32px right triangles. Each tab keeps its own colour. The frame matches the selected tab. The inner window has an 8px radius and 736px desktop height. Drop the frame inset from 32 to 16 at 895px. At 719px and below use the viewport width for the frame, a 319px tab strip and a window rounded down to whole cells from the smaller of 600px and 78svh.
- Leave four blank rows before the closing illustration. At 40 columns use a 19 × 8 cell panel at top left, 9 × 13 on the right starting at row four, and 8 × 8 on the left starting at row fourteen. Float a roughly 985 × 222 outlined heading across them. Keep its painted layer pointer-transparent. At tablet sizes put the wide panel above the heading and the two small panels side by side below the copy. On phones put the heading first and stack the art. Repeat the setup block and end with a charcoal footer, compact links and a return to the top.

## Interaction timing

Use these when implementing the corresponding effect. Choose the parts that communicate an actual change in the product. The source uses `cubic-bezier(.22,1,.36,1)` for settling and `cubic-bezier(.34,1.36,.64,1)` for small overshoots.

| Trigger | Observable sequence |
| --- | --- |
| Fine pointer enters a cell | Fill the 31px interior immediately, hold 250ms, fade 600ms ease-out. Reuse a bounded pool. Leave the rules and foreground untouched. |
| Navigation and setup | Colour transitions take 150ms. At 1023px and down the menu opens from 4px above. The primary button has a 24px clipped label slot and scales to .99 while pressed. |
| New item | The plus responds in 85ms. Insert beside the dashed slot, pushing older cards toward the cropped edge. |
| Import | Drop a chip over 380ms. Reveal the name over 300ms after 80ms. Stagger file rows by 90ms. |
| Expand a branch | Rotate the caret over 160ms, open the group over 220ms, offset children by 30ms each. |
| Reveal a change | For index `i` starting at zero, fill each line over 460ms starting at `250 + 90i` ms. Scale changed words over 300ms at `420 + 90i`. Fill summary pips over 200ms at `700 + 70i`. Keep + and − signs visible. |
| Duplicate an item | Lift for 320ms. Draw the copy and connector over 480ms with separate x and y easing so it arcs toward the destination. |
| Switch file previews | Change label colour and fade content over 160ms. Scale the underline over 200ms. |
| Explore a tile | Dim the backdrop over 360ms while the illustration opens into a labelled dialog. Escape closes it and focus returns to the trigger. |

With reduced motion, skip the trail, rolling, staggering and travel. Preserve the end state, focus and copy feedback. A keyboard or touch user should be able to act without waiting for a hover or animation.
