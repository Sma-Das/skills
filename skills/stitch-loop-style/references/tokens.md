# Tokens

The light values were read from the stylesheet behind stitch.google.com/loop. The dark values are this skill's own, because the source has no dark theme. Every token is a custom property on `.sl-page` in [stitch-loop.css](../assets/stitch-loop.css).

## Surfaces and ink

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--sl-bg` | `#d9d9d9` | `#121215` | Page |
| `--sl-container` | `#e5e7ea` | `#1b1c20` | Cards, logo bar |
| `--sl-elevated` | `#f2f3f5` | `#24252b` | Panels, tiles, chips, the stage word and rings |
| `--sl-window` | `#ffffff` | `#2b2c33` | Window mocks |
| `--sl-fg` | `#07060c` | `#f2f3f5` | Ink |
| `--sl-muted` | `#07060c9e` (62%) | `#f2f3f5a8` | Body copy, subtitles, axes. 5.1:1 on the page, 5.4:1 on cards |
| `--sl-eyebrow` | `#07060cc7` | `#f2f3f5c7` | Hero eyebrow |
| `--sl-border` | `#07060c24` | `#f2f3f529` | Rare outlines |
| `--sl-hairline` | `#07060c14` | `#f2f3f514` | Window chrome, split buttons |

## Accent

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--sl-accent` | `#4f44e1` | `#8b84ff` | Kickers, deltas, rings, current bar, metric values. 4.6:1 on the page, 5.2:1 on cards |
| `--sl-accent-ink` | `#4338ca` | `#c9c5ff` | Text on the soft tint. 5.2:1 |
| `--sl-accent-soft` | `#d1cef6` | `#2d2a63` | Highlight pills, state badges, selection |
| `--sl-accent-muted` | `#b1aded` | `#3f3a86` | Past bars |
| `--sl-accent-wash` | `#4f44e114` | `#8b84ff1f` | Active rows in mocks |
| `--sl-chart-muted` | `#bdbdbd` | `#4d4e56` | The comparison line in card charts |
| `--sl-chart-fill` | `#6d65e2` | `#7a72f0` | Column fills, on a `--sl-accent-soft` track |

## Aurora

Used only in the orbit, glass, the glow button, glass funnels, and the footer horizon. The values are the same in both themes.

| Token | Value |
| --- | --- |
| `--sl-cyan` | `#04cffe` |
| `--sl-mint` | `#7bfff1` |
| `--sl-violet` | `#b47cff` |
| `--sl-cream` | `#fff4d9` |
| Ribbon | `#04cffe` → `#4f44e1` → `#b47cff` |
| Orbit glow | `#5ff2df` → `#04cffe` → `#6b5bff` → `#d2a8ff` |
| Glass light | Mint `#c2faf4` from the top centre, cream `#fbf1cf` and aqua `#abfff6` from the bottom right, cream rim `#fffdf0b8` |
| Glow button | Mint `#a2f2ea` and `#aef5ed` from below, lilac `#b8baf8`, rim `#bfc2f8` → `#bce0f8` → `#e2fafa` → `#faf7e6` |
| Horizon | Cream `#f7e7c1` → sky `#9becff`, blurred 86px, under a teal `#32c6d3` → indigo `#7674f3` rim |

## Type

Google Sans Flex for everything, at weight 400. Google Sans Code for labels.

| Class | Phone | ≥ 600px | ≥ 860px |
| --- | --- | --- | --- |
| `.sl-display` | 48/1.15, −0.015em | 68/1.2, −0.02em | 88/1.25 |
| `.sl-h1` | 38/1.06, −0.02em | 48/1.04 | 60/1 |
| `.sl-h2` | 26/1.2, −0.01em | 30 | 36 |
| `.sl-h3` | 24/1.3 | 28/1.32 | 36/1.35 |
| `.sl-body` | 15/1.4 | 16/1.38 | 18/1.35 |
| `.sl-eyebrow` | mono 12, +0.1em, uppercase | 14 | 18 |
| `.sl-label` | mono 12, +0.02em, uppercase | | |
| `.sl-code` | mono 13/1.35 | 15 | |
| Section subtitle | mono `clamp(14px, 1.25vw, 18px)`, muted, sentence case | | |
| Stage word | `55.94cqw` (805.5px at 1440), `font-size-adjust: ex-height .5`, −0.02em | | |

## Grid and spacing

| Breakpoint | Columns | Gap | Side padding |
| --- | --- | --- | --- |
| Phone | 4 | 16 | `max(20px, 50% − 250px)` |
| ≥ 600px | 8 | 24 | `max(40px, 50% − 420px)` |
| ≥ 860px | 12 | 24 | `max(40px, 50% − 580px)` |
| ≥ 1440px | 12 | 24 | `max(80px, 50% − 600px)` |

Sections are 56px apart vertically on phones and 84px from 860px. Card rows are 1152px wide at most, with 12–18px gaps.

## Shape

| Token | Value | Use |
| --- | --- | --- |
| `--sl-radius-card` | 24px | Cards, panels, categories, logo bar |
| `--sl-radius-glass` | 42px | Strip cards |
| `--sl-radius-window` | 16px | Window mocks |
| `--sl-radius-box` | 12px | Small boxes |
| Round | 999px | Buttons, pills, chips, badges, the docked header |
| `--sl-shadow-soft` | `0 4px 18px #07060c14` | Docked header |
| Progress ring | 76px, 3px stroke, track at 14% ink, dashed `6 5.3` when not set up | |
| Stage rings | stroke 36 in `--sl-elevated`, r 115.3 in the 552 × 269 track box | |
