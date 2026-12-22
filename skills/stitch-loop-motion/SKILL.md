---
name: stitch-loop-motion
description: "Add the motion language of stitch.google.com/loop to any interface: a comet that orbits a track with a tapered ribbon of light and pulsing checkpoints, overlapping entrance choreography, cards that tip up out of the page, a card row where the hovered card widens and draws its chart, slot-machine reels and step rails on one clock, a card strip whose arriving card assembles itself, and a docking header. Works without the Stitch Loop look. Use when the user asks for Stitch Loop's animations, or wants an orbiting comet, staggered entrance choreography, or a widening hover card row on an existing design. For the full Stitch Loop look, use stitch-loop-style."
---

# Stitch Loop motion

Use this when an interface should move the way stitch.google.com/loop moves. The motion is calm but alive. One thing, the orbit, runs all the time. Everything else plays once, when it arrives, and tells you what just changed. This skill brings the motion only. It works on top of any visual system. For the full look, use it with [stitch-loop-style](../stitch-loop-style/SKILL.md), which ships a synced copy of these files.

Every timing, curve, and distance here was read from the source's CSS and scripts. The [motion catalog](references/catalog.md) lists each one with the reasoning behind it.

## The orbit is the signature

A small dark comet runs a closed track once every 3.1s. Behind it trails a ribbon that is 26% of the track long, bright and thick at the head and thin and faint at the tail, in a cyan to indigo to violet gradient. Under the track, a wide, blurred aurora dash follows it. Checkpoints sit on the track. Each one swells, throws out a ring, and fades as the comet passes. Labels near the checkpoints brighten at the same moment.

What makes it feel physical is the easing. The comet runs each half of the lap on `cubic-bezier(.48,.21,.52,.79)`. It slows to a third of its speed at the two far ends and swings through the middle, like a weight on a string. Keep this curve. A linear orbit looks like a loading spinner.

[orbit.js](assets/js/orbit.js) builds all of it from one path:

- `figureEight()` is the source's track, two rings joined by an S-shaped crossing (the outside of "oo"). `ring()` is a single circle and `stadium()` a pill around a button or field. You can also pass any closed path `d` with its box.
- The ribbon is many dashes that end at the comet, drawn tail first. `taper()` sets each one's width and opacity so the stack blends into a smooth falloff. A blurred bloom layer goes under a sharp arc layer.
- Checkpoint pulses are timed from the easing, not by eye. `pulseDelay()` works out when the comet reaches each point, so the pulses stay in step at any period or playback rate.
- All the layers share one start time. They pause when off screen and resume together.
- WebKit Safari gets the lite build: half the layers, with CSS blur in place of SVG filters.

Use the orbit once per page, as the hero. A second, smaller orbit (around a call to action or an empty state) is the most a page should carry. Never put it on a control people use repeatedly.

## Arrivals overlap

Things arrive in sequence, but they never wait for each other. The hero runs eyebrow, title, lede, buttons, and descriptor 60 to 370ms apart. Each takes 0.74 to 0.82s on `cubic-bezier(.16,1,.3,1)`, which starts fast and settles long, so five parts read as one gesture. The stage follows: the left glyph swings in from 72px left with 4° of tilt, the centre rises 24px from 90%, the right glyph swings in from the right, and the orbit scales up from 94%. Each starts 100ms after the last.

Further down the page:

- Section headers rise 22 to 28px over 0.64s.
- Cards tip up out of the page, from `perspective(900px) translateY(34px) rotateX(6deg) scale(.96)` over 0.72s, 90ms apart.
- Chart bars grow from 15% height 34ms apart, after a 140ms beat. Lines draw in, the endpoint pops on an overshoot curve, and the value marker drops 8px into place.
- Progress rings fill over 1.15s.

- Columns fill from the floor 65ms apart, and the area under a line fades in as the line draws.

All of these are attributes in [loop-motion.css](assets/loop-motion.css) (`data-lm-enter`, `data-lm-rise`, `data-lm-tilt`, `data-lm-bars`, `data-lm-cols`, `data-lm-draw`, `data-lm-fill`, `data-lm-pop`, `data-lm-drop`, `data-lm-gauge`). `inView()` in [choreo.js](assets/js/choreo.js) holds them back until they scroll in. It flips them back when they leave, so the hero replays its entrance when you return to the top. Pass `once: true` to turn that off.

## Cards make room

In a row of cards, the one under the pointer widens and its siblings give way, in one 0.52s glide on `cubic-bezier(.22,1,.36,1)`. The siblings narrow, scale their titles to 81%, and hide their copy. The widened card slides a chart in from 14px to the right, and the chart draws as it arrives: the comparison line, then the accent line, the area under it, the endpoint pop, and the marker drop. Moving the pointer to another card hands the space over in the same glide. Leaving the row gives every card its share back.

It stays smooth because nothing reflows while the widths move. The copy column has a fixed width. The resting description is fixed to the resting card's width, and the widened card cross-fades to a second copy set to the column's width. Without that, every line of text rewraps on every frame and the motion judders.

`expandRow()` wires it up. One card is open at a time: pointer entry or focus opens it, leaving or blurring it closes it, and a tap opens one by focusing it. Under 860px the cards stack and each chart sits under its copy and draws on arrival.

## State changes run on one clock

Work in progress shows as a sequence of states: idea, coding, open PR, merged. One timer in `sequence()` steps through the states every 950ms. Everything that shows a state hangs off that clock:

- **Reel.** A one-line window over a column of icons. It steps on `cubic-bezier(.68,-.55,.27,1.55)`, so it winds back a hair and overshoots into the next state. At the end it jumps back to the start without travelling.
- **Swap.** Labels and badges cross-fade in place over 0.28s.
- **Rail.** A vertical timeline. The active step's line fills over 2.4s, its dot breathes, and finished steps stay filled.
- **Rows and terminal lines.** They come in one by one, 90 to 110ms apart, and a block cursor blinks in steps.

Use a reel where the state has an icon, a swap where it has words, and a rail where the steps are the story.

## The strip morphs

A strip of cards sits on a centred track. The centre card is full size and its neighbours sit at 95%, dimmed. A change slides the track and swaps the scales in a single 0.72s glide on `cubic-bezier(.22,1,.36,1)`. The arriving card can then assemble its parts over 1.75s, each in its own window. The windows start at 47%, right as the slide settles: background, then header, gauge, prompt, metric, sources, action, chart, value, and badge, a few percent apart. [strip.js](assets/js/strip.js) handles the roles, swipes over 36px, clicks on a neighbour, the arrow keys, autoplay, and announcements. The source advances the strip when the centre card's task reel finishes, so the two motions tell one story.

## The rest

- **Dock header.** At the top, the header is just its contents. After scrolling it tightens into a frosted pill and drops 10 to 14px. Scrolling down hides it, scrolling up brings it back (`dock()`).
- **Marquee.** Two rows of integrations drift in opposite directions over 15s and pause under the pointer (`marquee()` makes the loop seamless).
- **Horizon.** A footer glow breathes over 6s and comes to full strength as the footer arrives (`scrollVars()`).
- **Scroll shrink.** The hero stage shrinks by up to 8% as it scrolls away.
- **Press.** Buttons lift 1.5px on hover and settle to 98.5% on press, over 0.18s.

## Rules

- Keep the three curves apart. Use `--lm-ease-enter` for arrivals, `--lm-ease-glide` for layout, morphs, and chart draws, and `--lm-ease-orbit` only for the orbit. The reel and pop overshoots belong to small things: an 18px icon, a 10px dot. Never put them on a card or a panel.
- Only the orbit, spinners, the cursor, the marquee, and the horizon loop forever. Everything else plays once per arrival.
- Stagger by 34ms for marks in a chart, 90ms for cards and rows, and 100ms for the big hero pieces. Wider gaps make the page feel slow.
- Never animate layout to show data. Bars grow with `scaleY` from their baseline, and lines draw with a dash offset.
- With reduced motion, everything lands in its final state. The orbit is drawn but still, with the comet parked mid-lap. Reels and rails show their last state. The strip keeps every control and just doesn't travel. Without JS, everything is visible and nothing is hidden.

## Apply it

1. Copy [loop-motion.css](assets/loop-motion.css) and the scripts you need ([orbit.js](assets/js/orbit.js), [choreo.js](assets/js/choreo.js), [strip.js](assets/js/strip.js)) into the project. They are ES modules with no dependencies. In React, Vue, or Svelte, mount them in an effect and call the returned `destroy()` or `stop()` on cleanup.
2. Put `data-in-view="true"` on each section and element that should enter, then call `inView(document)`. Add the `data-lm-*` attributes and `--lm-delay` and `--lm-index` values. `stagger()` writes the indexes.
3. For the hero, give a positioned element the track's aspect ratio, draw the track's own shape inside it (two rings, a pill), and call `mountOrbit(host, { track, checkpoints, labels })`. Name your own stages for the labels.
4. For a row of cards that make room, follow the markup in the comment above `[data-lm-expand-row]` in loop-motion.css and call `expandRow(row)`.
5. Wire reels, swaps, and rails to one `sequence()`. Drive the strip from its `onEnd`, or give it `autoplay`.
6. Check against [the demo](assets/demo.html) at ¼ speed. Confirm that the checkpoints fire as the comet passes, that nothing waits for something else to finish, that no overshoot lands on a large surface, and that the page reads with reduced motion and with scripts off. Serve the folder over HTTP, because the demo uses ES modules.
