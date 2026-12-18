# Recipe

A still in this style is a flat dark-green field, one hot orange, white bold type with an orange caret, and either a construction drawing or a bitmap glyph field. Both layouts below are built from the same tokens. Reproduce either one and the picture reads as the same system.

Save the Python at the bottom as `render.py` next to this file and run `python3 render.py`. It writes four PNGs into `reference-render/`: statement and matrix, each at 1600×900 and 1080×1080. Needs Pillow and Noto Sans Bold (the path is in the script). The SVG further down is the statement layout with no dependencies.

## Tokens

| Token | Value |
| --- | --- |
| Field | `#01110E` |
| Orange | `#FF5500` |
| White | `#FFFFFF` |
| Mint | `#8FC4B8` |
| Silver | `#A9C0C0` |
| Mint dim | `#1F4C44` |
| Blue | `#16324F` |
| Blue dim | `#0E2034` |
| Face | Geist or Inter. Weight 700 for sentences, 800 for a single display line. |
| Fallback face | Noto Sans Bold. Cap height is 0.714 em. |
| Sentence cap height | 0.0297 × canvas width |
| Display cap height | 0.046 × canvas width |
| Tracking | −0.02 em |
| Line height | 0.92 em (baseline to baseline) |
| Caret width | 10 px at width 1920, so 0.0052 × width |
| Caret height | 1.15 × cap height |
| Caret gap | 0.06 em after the last glyph |

Scale every pixel measurement by `canvas_width / 1920`, except vertical insets that are given as a fraction of height. Cells stay square in pixels. Do not stretch the grid to force a 16:9 cell.

## Layout A — statement

Use this when the frame is a sentence on a technical drawing.

1. Fill the canvas with `#01110E`. No gradient, no noise.
2. Draw an orange square grid. Cell size is `313 / 1920 × width` (260.8 px at 1600, 176.1 px at 1080). Place lines on half-cell offsets from the center, so the center of the canvas is the middle of a cell, not a line. Stroke is `max(1, round(2 × width / 1920))` px.
3. Draw the two orange diagonals that pass through the center, same stroke. Do not put a diagonal in every cell.
4. Draw an orange circle centered on the canvas with radius `2.5 × cell`. On 16:9 it runs off the top and bottom and stays inside the left and right edges. On a square it sits inside the canvas. That difference is correct. Do not switch to an ellipse to make it fit.
5. Draw a white chamfered rectangle, stroke 2 px at width 1920. Edges at 15.2% and 84.8% of the width, 23.9% and 76.1% of the height. Cut each corner at 45° by `54 / 1920 × width` px. Straight cuts, not radii.
6. Along the inside of that rectangle, draw white ticks. Pitch is `23.4 / 1920 × width`. Stroke matches the frame. Lengths cycle through 8, 10, 12, 18, 12, 10, 14, 22 px at height 1080 (scale by height for the top and bottom, by width for the sides). They point inward. They are not all the same length.
7. Set the sentence in the face above, centered as a block on the canvas. Three short lines is the right amount. Color `#FFFFFF`.
8. Park the orange caret immediately after the last glyph of the last line.

The grid stays behind the type. Opaque glyphs cover it. Do not knock the grid out, and do not dim it.

## Layout B — matrix

Use this when the frame is a line of type on a living field.

1. Same field fill.
2. Cell is `round(19 × width / 1920)` px, at least 11. Draw a 5×7 bitmap glyph at the top of the cell. The alphabet is `0 N R H O # / \ | + :`. Nothing else.
3. Place seven clumps. A cell's chance of a bright glyph rises toward the clump center and is zero in the gaps. Color the core silver or mint, the edge mint-dim. Separately, about 4–5% of all cells get a dim blue glyph, including the gaps. The field color should still be most of the picture (around 85% or more).
4. Orange bars sit on those rows. Height is `round(15 × width / 1920)` px, vertically centered in the cell, width 2–7 cells, square ends. Give them two or three diagonal streams: each stream's column walks with the row (`column ≈ origin + slope × row`) and skips a few rows. Leave the vertical middle band empty so the type has air.
5. Four white corner brackets. Inset 28 px from the side and 38 px from the top or bottom, at width 1920 and height 1080. Arm length 65 px, 45° chamfer of 34 px in each axis, stroke 3 px. Mirror for the other corners.
6. Eight orange squares, `26 / 1920 × width` on a side, no radius. Two on the left edge and two on the right, inset 28 px, with centers 177/1080 of the height above and below the middle. Two on the top edge and two on the bottom, inset 40 px, with centers 632/1920 of the width left and right of the middle.
7. One centered line of white type at the sentence size, plus the caret. A left-aligned alternative is also in the system: put the block in the left third, first baseline near the vertical center, same size and caret.

## Motion, if the still becomes a sequence

Hold each card 2–4 seconds. Cut. Do not crossfade the whole frame. One beat can be the field plus a single caret.

- Type writes at about 12–20 characters per second. The caret is the end of the string. It does not blink on its own.
- On a statement card, draw the top and bottom rules and the corner cuts first. Close the sides over the next second while the type is still writing.
- Glyph clumps stay where they are, but which character is in a cell changes every few frames.
- Bars slide along their diagonal streams at a steady speed. No overshoot.
- Brackets and squares do not move during a card.

30 fps. Linear motion is enough. Do not add bounce, spring, or a blur trail.

## Do

- Keep the field flat `#01110E` and mostly empty.
- Use `#FF5500` as a flat fill for bars, squares, the caret, and hairline construction.
- Draw glyphs as bitmaps on the 19 px grid, clumped, with a dim blue layer in the gaps.
- Set type in a bold grotesque, tight leading, with the orange caret as the last mark.
- Cut corners at 45°. Vary the tick lengths.
- Keep the construction grid square, and keep the circle at exactly 2.5 cells with a single X through the center.

## Don't

- Don't use pure black, navy, cool gray, or a vignette.
- Don't add a second accent, a gradient, a glow, grain, glass, or a drop shadow.
- Don't draw the classic falling-character rain, katakana, or real source code.
- Don't round the corners into pills. The cuts are straight chamfers.
- Don't set the headline in a light weight, a serif, or a monospace.
- Don't fill every grid cell with a diagonal. The drawing is an X, a circle, and the square grid.
- Don't put a logo or a wordmark in the corner. The type is the only words.
- Don't center a symbol made of rounded blobs next to the type. That mark is not part of this system.

## SVG statement, 1600×900

Paste into a file and open it. Swap the three lines. The face falls through to a local grotesque if Geist and Inter are not installed.

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
  <rect width="1600" height="900" fill="#01110E"/>
  <g fill="none" stroke="#FF5500" stroke-width="2">
    <path d="M148 0V900M409 0V900M670 0V900M930 0V900M1191 0V900M1452 0V900"/>
    <path d="M0 59H1600M0 320H1600M0 580H1600M0 841H1600"/>
    <path d="M0 -350L1600 1250M0 1250L1600 -350"/>
    <circle cx="800" cy="450" r="652"/>
  </g>
  <g fill="none" stroke="#FFFFFF" stroke-width="2">
    <path d="M288 215H1312L1357 260V640L1312 685H288L243 640V260Z"/>
  </g>
  <text x="800" y="400" fill="#FFFFFF" text-anchor="middle"
        font-family="Geist, Inter, 'Noto Sans', sans-serif"
        font-weight="700" font-size="66" letter-spacing="-1.3">
    <tspan x="800" dy="0">Quiet systems</tspan>
    <tspan x="800" dy="61">for private</tspan>
    <tspan x="800" dy="61">software.</tspan>
  </text>
  <rect x="1048" y="492" width="8" height="55" fill="#FF5500"/>
</svg>
```

The caret x in that SVG is tuned to this particular string in Noto Sans Bold at 66 px. If the line changes, put the rect 0.06 em to the right of the last glyph and align its top with the cap top.

## Python generator

The script writes both layouts at both sizes. Change the strings in `render()`. Do not add a logo.

```python
#!/usr/bin/env python3
"""Render two layouts in the measured technical-HUD style.

Layouts
  statement  Flat field, orange construction grid, circle of radius
             2.5 grid cells, white chamfered frame with a tick ruler,
             centered bold grotesque, orange caret.
  matrix     Same field, clumped bitmap glyphs, orange cell-bars,
             chamfered corner brackets, eight orange squares,
             one centered line and an orange caret.

Sizes written: 1600x900 and 1080x1080.
No logo, no wordmark, no source name.

Run:
  python3 render.py
"""

from __future__ import annotations

import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent / "reference-render"
FONT_PATH = "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf"

# Tokens measured from the 1920x1080 frames.
FIELD = (1, 17, 14)          # #01110E
ORANGE = (255, 85, 0)        # #FF5500
WHITE = (255, 255, 255)      # #FFFFFF
MINT = (143, 196, 184)       # #8FC4B8  bright glyph
MINT_DIM = (31, 76, 68)      # #1F4C44
SILVER = (169, 192, 192)     # #A9C0C0  brightest glyphs
BLUE = (22, 50, 79)          # #16324F  sparse under-layer
BLUE_DIM = (14, 32, 52)      # #0E2034

# 5x7 bitmap alphabet. Only the shapes that actually appear in the field.
GLYPHS = {
    "0": ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
    "N": ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
    "R": ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
    "H": ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
    "O": ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
    "#": ["01010", "01010", "11111", "01010", "11111", "01010", "01010"],
    "/": ["00001", "00010", "00100", "01000", "10000", "00000", "00000"],
    "\\": ["10000", "01000", "00100", "00010", "00001", "00000", "00000"],
    "|": ["00100", "00100", "00100", "00100", "00100", "00100", "00100"],
    "+": ["00100", "00100", "11111", "00100", "00100", "00000", "00000"],
    ":": ["00000", "00100", "00100", "00000", "00100", "00100", "00000"],
}
CHARSET = list(GLYPHS)


def font_for_cap(cap_px: int) -> ImageFont.FreeTypeFont:
    """Noto Sans Bold cap-height is ~0.715 em. Solve for the em size."""
    em = max(8, round(cap_px / 0.715))
    return ImageFont.truetype(FONT_PATH, em)


def text_width(font: ImageFont.FreeTypeFont, text: str, tracking: float) -> float:
    width = 0.0
    for ch in text:
        width += font.getlength(ch) * (1.0 + tracking)
    return width


def draw_tracked(draw, xy, text, font, fill, tracking=-0.02):
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=font, fill=fill)
        x += font.getlength(ch) * (1.0 + tracking)
    return x


def cap_top_offset(font: ImageFont.FreeTypeFont) -> int:
    """Pixels from the PIL baseline-relative origin down to the cap top.

    PIL's text y is the top of the em box, which includes internal leading.
    Measure 'H' so the caret can share the cap box.
    """
    bbox = font.getbbox("H")
    return bbox[1]


def cap_height(font: ImageFont.FreeTypeFont) -> int:
    bbox = font.getbbox("H")
    return bbox[3] - bbox[1]


def draw_construction(draw, w, h):
    """Square grid, the two center diagonals, circle r = 2.5 cells.

    Cell size is 313/1920 of the width, so cells stay square in pixels.
    On 16:9 the circle is cropped by the top and bottom edges.
    """
    cell = 313 * w / 1920
    stroke = max(1, round(2 * w / 1920))
    cx, cy = w / 2, h / 2
    k = 0
    while True:
        placed = False
        for sign in (-1, 1):
            x = cx + sign * (k + 0.5) * cell
            if -2 <= x <= w + 2:
                draw.line([(x, 0), (x, h)], fill=ORANGE, width=stroke)
                placed = True
            y = cy + sign * (k + 0.5) * cell
            if -2 <= y <= h + 2:
                draw.line([(0, y), (w, y)], fill=ORANGE, width=stroke)
                placed = True
        if not placed:
            break
        k += 1
        if k > 12:
            break
    # Only the two diagonals through the center. A full lattice of
    # diagonals was measured as absent: parallel diagonals, when present,
    # are short corner segments, not lines across the frame.
    for slope in (1, -1):
        y0 = cy + slope * (0 - cx)
        y1 = cy + slope * (w - cx)
        draw.line([(0, y0), (w, y1)], fill=ORANGE, width=stroke)
    radius = 2.5 * cell
    draw.ellipse(
        [cx - radius, cy - radius, cx + radius, cy + radius],
        outline=ORANGE,
        width=stroke,
    )


def chamfered_polygon(x0, y0, x1, y1, cut):
    return [
        (x0 + cut, y0),
        (x1 - cut, y0),
        (x1, y0 + cut),
        (x1, y1 - cut),
        (x1 - cut, y1),
        (x0 + cut, y1),
        (x0, y1 - cut),
        (x0, y0 + cut),
    ]


def draw_ticks(draw, w, h, x0, y0, x1, y1):
    """Ruler ticks. Pitch ~23.4px at 1920. Lengths modulate; they are not equal."""
    pitch = 23.4 * w / 1920
    stroke = max(1, round(2 * w / 1920))
    pattern = [8, 10, 12, 18, 12, 10, 14, 22]
    # Top and bottom, pointing inward.
    x = x0 + pitch
    i = 0
    while x < x1 - pitch * 0.4:
        length = pattern[i % len(pattern)] * h / 1080
        draw.line([(x, y0), (x, y0 + length)], fill=WHITE, width=stroke)
        draw.line([(x, y1), (x, y1 - length)], fill=WHITE, width=stroke)
        x += pitch
        i += 1
    # Left and right.
    y = y0 + pitch
    i = 0
    while y < y1 - pitch * 0.4:
        length = pattern[i % len(pattern)] * w / 1920
        draw.line([(x0, y), (x0 + length, y)], fill=WHITE, width=stroke)
        draw.line([(x1, y), (x1 - length, y)], fill=WHITE, width=stroke)
        y += pitch
        i += 1


def draw_frame(draw, w, h):
    """White chamfered rectangle, centered. Insets measured on the 16:9 frame."""
    x0 = 0.152 * w
    x1 = 0.848 * w
    y0 = 0.239 * h
    y1 = 0.761 * h
    cut = 54 * w / 1920
    stroke = max(1, round(2 * w / 1920))
    draw.polygon(chamfered_polygon(x0, y0, x1, y1, cut), outline=WHITE)
    # polygon outline is 1px; overdraw the edges at the real stroke by
    # stroking each side, including the chamfer cuts.
    pts = chamfered_polygon(x0, y0, x1, y1, cut)
    pts.append(pts[0])
    draw.line(pts, fill=WHITE, width=stroke)
    draw_ticks(draw, w, h, x0, y0, x1, y1)


def draw_bracket(draw, origin, corner):
    """One chamfered corner bracket.

    At 1920px: 3px stroke, 65px arms, 34px chamfer run, inset (28, 38).
    corner is 'tl', 'tr', 'bl', or 'br'. origin is (width, height).
    """
    width, height = origin
    ix = 28 * width / 1920
    iy = 38 * height / 1080
    arm = 65 * width / 1920
    chamfer = 34 * width / 1920
    stroke = max(2, round(3 * width / 1920))

    if corner == "tl":
        x, y = ix, iy
        pts = [(x, y + arm), (x, y + chamfer), (x + chamfer, y), (x + arm, y)]
    elif corner == "tr":
        x, y = width - ix, iy
        pts = [(x - arm, y), (x - chamfer, y), (x, y + chamfer), (x, y + arm)]
    elif corner == "bl":
        x, y = ix, height - iy
        pts = [(x, y - arm), (x, y - chamfer), (x + chamfer, y), (x + arm, y)]
    else:
        x, y = width - ix, height - iy
        pts = [(x - arm, y), (x - chamfer, y), (x, y - chamfer), (x, y - arm)]
    draw.line(pts, fill=WHITE, width=stroke)


def draw_squares(draw, w, h):
    """Eight flat orange squares. 26px at 1920. Edge-inset and mid-edge pairs."""
    s = 26 * w / 1920
    side_x = 28 * w / 1920
    # Vertical centers of the side pair sit 177/1080 away from mid-height.
    dy = 177 * h / 1080
    top_y = 40 * h / 1080
    # Top/bottom pair sits 632/1920 away from mid-width.
    dx = 632 * w / 1920
    cy, cx = h / 2, w / 2
    boxes = [
        (side_x, cy - dy - s / 2),
        (side_x, cy + dy - s / 2),
        (w - side_x - s, cy - dy - s / 2),
        (w - side_x - s, cy + dy - s / 2),
        (cx - dx - s / 2, top_y),
        (cx + dx - s / 2, top_y),
        (cx - dx - s / 2, h - top_y - s),
        (cx + dx - s / 2, h - top_y - s),
    ]
    for x, y in boxes:
        draw.rectangle([x, y, x + s, y + s], fill=ORANGE)


def blit_glyph(img, x, y, ch, color, scale):
    bits = GLYPHS[ch]
    pix = img.load()
    width, height = img.size
    for row, line in enumerate(bits):
        for col, bit in enumerate(line):
            if bit != "1":
                continue
            for sy in range(scale):
                for sx in range(scale):
                    xx = x + col * scale + sx
                    yy = y + row * scale + sy
                    if 0 <= xx < width and 0 <= yy < height:
                        pix[xx, yy] = color


def draw_matrix(img, rng):
    """Clumped bitmap field plus orange bars on the same row pitch.

    Cell is 19px at width 1920, nearly square. Glyphs are top-aligned
    in the cell (10px of ink, ~9px of gap on the source).
    """
    w, h = img.size
    cell = max(11, round(19 * w / 1920))
    scale = 2 if cell >= 18 else 1
    glyph_h = 7 * scale
    # Keep the glyph inside the cell. If scale 2 overflows, drop to 1.
    if glyph_h > cell - 2:
        scale = 1
        glyph_h = 7
    blobs = []
    for _ in range(7):
        blobs.append(
            (
                rng.uniform(0.08, 0.92) * w,
                rng.uniform(0.06, 0.94) * h,
                rng.uniform(0.16, 0.34) * min(w, h),
            )
        )
    cols = w // cell + 1
    rows = h // cell + 1
    for row in range(rows):
        y = row * cell
        for col in range(cols):
            x = col * cell
            influence = 0.0
            for bx, by, rad in blobs:
                d = ((x - bx) ** 2 + (y - by) ** 2) ** 0.5
                influence = max(influence, max(0.0, 1.0 - d / rad))
            # Sparse blue under-layer, everywhere, including the gaps.
            if rng.random() < 0.045:
                color = BLUE if rng.random() < 0.55 else BLUE_DIM
                blit_glyph(img, x + 1, y + 1, rng.choice(CHARSET), color, scale)
            if influence < 0.15 or rng.random() > influence * 0.85:
                continue
            if influence > 0.82 and rng.random() < 0.25:
                color = SILVER
            elif influence > 0.45:
                color = MINT
            else:
                color = MINT_DIM
            blit_glyph(img, x + 1, y + 1, rng.choice(CHARSET), color, scale)
    # Orange bars sit on glyph rows and their x positions walk in
    # diagonal streams, which is what makes the field read as a wave
    # rather than confetti. Height is ~15px at width 1920.
    draw = ImageDraw.Draw(img)
    bar_h = max(4, round(15 * w / 1920))
    streams = [
        (0.55, rng.uniform(0, cols), 3),
        (-0.40, rng.uniform(0, cols), 4),
        (0.85, rng.uniform(0, cols), 5),
    ]
    for slope, origin, every in streams:
        for row in range(2, rows - 2, every):
            y_center = row * cell + cell / 2
            if abs(y_center - h / 2) < 0.11 * h:
                continue
            col = int(origin + slope * row) % cols
            span = rng.choice([2, 3, 4, 5, 7])
            if col + span >= cols:
                col = max(0, cols - span - 1)
            x = col * cell
            y = row * cell + (cell - bar_h) / 2
            draw.rectangle(
                [x, y, x + span * cell - max(2, cell // 5), y + bar_h],
                fill=ORANGE,
            )


def draw_statement_type(draw, w, h, lines):
    cap = max(18, round(0.0297 * w))
    font = font_for_cap(cap)
    tracking = -0.02
    # Baseline-to-baseline is 73/57 of the measured cap height ≈ 1.28 cap,
    # which is ~0.90 em. Use 0.92 em so descenders do not collide.
    line_gap = font.size * 0.92
    top_pad = cap_top_offset(font)
    block_h = top_pad + (len(lines) - 1) * line_gap + cap_height(font)
    y = (h - block_h) / 2
    last_end = None
    last_baseline_top = None
    for i, line in enumerate(lines):
        tw = text_width(font, line, tracking)
        x = (w - tw) / 2
        draw_tracked(draw, (x, y), line, font, WHITE, tracking)
        if i == len(lines) - 1:
            last_end = x + tw
            last_baseline_top = y + top_pad
        y += line_gap
    caret_w = max(4, round(10 * w / 1920))
    caret_h = cap_height(font) * 1.15
    gap = font.size * 0.06
    cx = last_end + gap
    cy = last_baseline_top - caret_h * 0.08
    draw.rectangle([cx, cy, cx + caret_w, cy + caret_h], fill=ORANGE)


def draw_matrix_type(draw, w, h, line):
    cap = max(18, round(0.0297 * w))
    font = font_for_cap(cap)
    tracking = -0.02
    tw = text_width(font, line, tracking)
    x = (w - tw) / 2
    y = (h - font.size) / 2
    end = draw_tracked(draw, (x, y), line, font, WHITE, tracking)
    caret_w = max(4, round(10 * w / 1920))
    caret_h = cap_height(font) * 1.15
    top = y + cap_top_offset(font) - caret_h * 0.08
    gap = font.size * 0.06
    draw.rectangle([end + gap, top, end + gap + caret_w, top + caret_h], fill=ORANGE)


def render(size, layout, seed):
    w, h = size
    img = Image.new("RGB", size, FIELD)
    rng = random.Random(seed)
    if layout == "statement":
        draw = ImageDraw.Draw(img)
        draw_construction(draw, w, h)
        draw_frame(draw, w, h)
        draw_statement_type(
            draw,
            w,
            h,
            ["Quiet systems", "for private", "software."],
        )
    elif layout == "matrix":
        draw_matrix(img, rng)
        draw = ImageDraw.Draw(img)
        for corner in ("tl", "tr", "bl", "br"):
            draw_bracket(draw, (w, h), corner)
        draw_squares(draw, w, h)
        draw_matrix_type(draw, w, h, "Keep the keys.")
    else:
        raise ValueError(layout)
    return img


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    jobs = [
        ((1600, 900), "statement", 7),
        ((1600, 900), "matrix", 11),
        ((1080, 1080), "statement", 7),
        ((1080, 1080), "matrix", 11),
    ]
    for size, layout, seed in jobs:
        img = render(size, layout, seed)
        path = OUT / f"{layout}-{size[0]}x{size[1]}.png"
        img.save(path, "PNG")
        print(path)


if __name__ == "__main__":
    main()
```
