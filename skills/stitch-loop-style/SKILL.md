---
name: stitch-loop-style
description: "Restyle a product or marketing page in the visual language of stitch.google.com/loop: a mid-grey page with lighter rounded cards, one sans at weight 400, mono labels, a single indigo accent, aurora glows reserved for glass and light, and a hero where the product name is set huge with its round letters drawn as an orbit. Includes the full motion of stitch-loop-motion. Use when the user asks for Stitch Loop's overall look, or asks for a soft grey-on-grey page with glass cards and one indigo accent. For the motion alone on an existing look, use stitch-loop-motion."
---

# Stitch Loop style

Use this when a page should look like stitch.google.com/loop. It is soft and quiet: grey on grey, one typeface at one weight, and one indigo. The colour and light all go into a few places: the orbit, the glass cards, the glow button, and the footer horizon. Apply it to the user's product. Keep their name, copy, and data. Don't reproduce Google's logo, the Stitch wordmark, its letterforms, product names, or marketing text.

The motion is half of the look. This skill ships a synced copy of [stitch-loop-motion](../stitch-loop-motion/SKILL.md) in `assets/motion/`. Read that skill for how the orbit, entrances, sequences, and strip work. This one covers what they sit on.

## Grey on grey

The page is a mid grey, `#d9d9d9`. Cards sit one step lighter (`#e5e7ea`) and panels inside them one step lighter again (`#f2f3f5`). Depth comes from those steps, not from borders or shadows. Cards have no border and no shadow. The only shadows are a soft drop under the docked header and the glow button, and the inner light on glass.

Ink is a near-black with a hint of violet, `#07060c`. Muted text is the same ink at 62%, which still reads 5.1:1 on the page. Never use a separate grey for text.

The source has no dark theme, so this skill derives one. The page goes to `#121215`, the steps go up from there, and the accent lifts to `#8b84ff` so it still reads as text. The aurora stays the same. It follows `prefers-color-scheme`, and `data-theme="light|dark"` forces one.

## One indigo, plus light

Indigo `#4f44e1` is the only accent. It colours kicker labels, deltas, progress rings, the current bar in a chart, and big metric numbers. Its soft tint `#d1cef6` with `#4338ca` text makes the highlight pills that name a source inside running text, and the state badges. Past values in a chart use `#b1aded`.

The aurora (cyan `#04cffe`, mint, indigo, violet `#b47cff`, and a warm cream) is light, not colour. Use it only for things that glow: the orbit's ribbon and blurred dash, the glass strip cards, the glow button, the funnel bars inside glass, and the horizon behind the footer. Never put it on text, on a flat card, or in an icon.

## Type: one face, one weight

Google Sans Flex at weight 400 sets nearly everything, from the 88px display down to 15px pills. Only the tiny state badges, chart labels and ranges, split buttons, and the stage reel word go up to 500. Hierarchy comes from size and tight tracking (−0.02em on headlines), never from bold. Google Sans Code sets every label: the hero eyebrow, section subtitles, kickers, axis labels, chips, and the terminal. Eyebrows are uppercase and tracked +0.1em. Section subtitles under a headline are mono, sentence case, and muted, which is unusual and a large part of the voice.

Headlines are short and plain ("Meet your agents"). Each section opens with a centred headline and a single mono line under it.

If the project must keep its own typeface, keep the roles: one humanist sans at regular weight, and one mono for labels.

## Shape

- Cards are 24px rounded. Glass strip cards are 42px. Windows inside cards are 16px.
- Buttons, chips, pills, badges, and the docked header are fully round.
- Icons are thin line icons (1.5–2px) at 18–34px.
- Status is a progress ring of 3px around a line icon. A dashed ring means something not yet set up.

## The hero

The hero is a short centred stack (mono eyebrow, display headline, one glow button, a muted descriptor line), then a stage. On the stage, the product's name is set huge, as wide as the viewport, in the panel grey, so it reads as a shape rather than a word. Its two round letters are drawn as rings, and the orbit runs around them with a label at each checkpoint naming a step of what the product does. The word is cropped by the edges of the viewport and the next section.

This needs a name with two round letters side by side, such as "oo", "oe", or "ao". If the name doesn't have them, use `ring()` around one round letter, or put the orbit on a pill around the call to action and set the name plainly. Don't change the product's name to fit the effect.

## The rest of the page

The source runs in this order, and it works for most products:

1. **Cards.** A featured card with a metric and a bar chart with a "now" marker, then a row of three where the card under the pointer widens and draws its chart while the other two make room. Each card has a progress ring, a title, an indigo mono kicker, and two lines of muted copy with highlight pills.
2. **Strip.** A centred strip of glass cards, one per goal. Each has a spinner and a title, a prompt tile, source and action pills, and a metric tile with an area chart. The task in the centre card steps through its states, then the strip moves on and the next card assembles itself.
3. **Chapters.** Two or three rows of copy beside a panel, alternating sides. Each has a dot and a line icon in a 90px side column. The panels hold a rail of steps, a reel of PR stages, or a terminal log.
4. **Workflow.** Three cards, each with a small window or terminal mock on top.
5. **Stack.** Integration chips grouped by category, and a logo bar that drifts.
6. **Footer.** The wordmark set large over the horizon glow, with mono links.

The [component recipes](references/components.md) give the markup for each one.

## Apply it

1. Copy [stitch-loop.css](assets/stitch-loop.css) and the whole `assets/motion/` folder into the project, or translate the [tokens](references/tokens.md) into its own system. The fonts load from Google Fonts. Check their terms before you self-host them.
2. Put `.sl-page` on the body or the app root. Lay sections out with `.sl-container` and `.sl-section`, and open each with `.sl-heading`.
3. Build the hero from the specimen's markup. Name the checkpoints after the user's own steps. Set the stage word in the user's product name.
4. Map the user's features onto cards, the strip, and chapters. Use one glow button per screen. Make other actions frost, solid, or quiet buttons.
5. Wire up the motion as in the specimen's script: `mountOrbit`, `inView`, `stagger`, `scrollVars`, `dock`, `marquee`, `expandRow`, `sequence`, and `mountStrip`.
6. For app screens rather than a landing page, keep the grey steps, the type roles, the indigo, the progress rings, and the mono labels. Drop the stage and the strip. Use the glow button and the orbit only around the one action that matters most.
7. Check against [the specimen](assets/specimen.html) in light, dark, and at 390px wide, served over HTTP. Confirm that nothing uses bold, that the aurora only appears where something glows, that there's one glow button in view, that nothing scrolls sideways, and that the page reads with reduced motion and with scripts off.

![The specimen hero in light](assets/specimen-light.png)
