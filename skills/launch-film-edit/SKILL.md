---
name: launch-film-edit
description: "Edit a product launch film so motion and sound carry across the cuts, without a timeline. Use when shots look good alone but the film has no flow, or when asked to make, cut or critique a launch, demo or promo video. Covers match cuts, beat cuts, J-cuts, sound bridges, silence before a reveal, the click and the result, and held end cards. Includes a shot-list film engine with a split-screen editing breakdown, generated sound, WebM and WAV export, and a lint that checks the cut against 22 rules from @beegnyc's thread. For a character-field title sequence use glyph-stream-motion."
---

# Launch film edit

A launch film can fail in a quiet way. Every shot looks finished and everything moves, but the film has no flow. Flow lives in the cuts: a shape that stays in place, a sound that starts early, a beat of silence before the product appears, a final figure held long enough to read.

This skill comes from [@beegnyc's 19 Dec 2026 thread](https://x.com/beegnyc/status/2134363157141582132). They cut a GetHookd launch film with an agent and no timeline. When it had no flow, they had the agent study the tutorials a human editor would learn from, then save those choices as a skill. The thread publishes the study prompt and 22 references. The [moves](references/moves.md) turn each reference into a rule with a skip condition and a way to spot the problem. The [research notes](../../research/beegnyc-launch-film-edit/thread.md) keep the thread and a second-by-second log of its film.

To teach an agent taste from your own references, use [taste-from-references](../taste-from-references/SKILL.md). This skill is the result of that method applied to launch films.

## Write the board first

A film here is a list of shots in [board.js](assets/board.js). Each shot has a length, a picture, its type, its sound, and the rule that justifies its cut. [film.js](assets/film.js) draws any frame from that list and schedules the sound to match. You edit the film by editing data, so every cut can be named, checked and changed.

1. **Write the argument.** Open on a chore the buyer wants gone (17). Show the exact control that ends it (05). Let each feature raise the need for the next. Close by bringing back the first image, wider (19), then hold the end card (22).
2. **Set the pulse.** Choose a `music.bpm` and make every `dur` a whole number of beats. At 100 bpm a beat is 0.6 s. Leave one short shot to break the pace (03).
3. **Choose each join.** Use `match` when the two shots can share a shape (07), `carry` when motion can continue across the cut (08), `flash` when there is a light (09), and a hard cut when the cut itself is the point.
4. **Lead with sound.** Start some effects before their cut with a negative `at` (J). Drop everything before the reveal with `quiet` (13). Keep one pulse under the uneven cuts (14).
5. **Run the lint.** `Film.lint(Film.compile(board))` returns notes naming the shot and the rule. Fix each one or justify it with `fast` or `offbeat`. The Tern board passes with no notes.
6. **Watch it as a stranger.** Play it with sound, then muted at phone size. Step across each cut with <kbd>Shift</kbd>+arrow. Fix the weakest cut and watch again. The author described their film as about 50 prompts, improved pass by pass with notes on the parts that needed changes.

## Shot fields

| Field | What it does |
| --- | --- |
| `dur` | Length in seconds. Shots play back to back. |
| `rule`, `say` | The move from [moves.md](references/moves.md) (`'01'`–`'22'` or `'J'`) and an optional line to show in the breakdown instead of the default rule. |
| `scene` | `type` (default), `wall`, `ui`, `key`, `counter` or `end`. |
| `bg` | `paper`, `night`, `accent`, `white`, or any CSS color. |
| `text`, `size`, `x`, `y` | Serif type. Wrap the one accent word in `*asterisks*`. Use `\n` for a line break. `color` and `accentColor` override the colors for the shot. |
| `build`, `per` | `'words'` reveals one word every `per` seconds. The layout uses the whole line, so words never shift. |
| `swap` | `[{ at, text }]` replaces the line in place. The first variant sets the left edge, so the line stays locked. |
| `overlay` | Type on a paper strip above the camera move, for `wall` and other moving scenes. |
| `circle` | `{ x, y, r, x1, y1, r1, style }`, the shape that carries a match cut. It moves from start to end values over the shot. |
| `camera` | `{ from, to, at, ease }`, a scale around a point. Use it to pull back for scale or push in on a word. |
| `join`, `speed`, `flash` | How the shot enters: `match`, `carry` (with `speed` in px/s), or `flash` (with peak opacity). |
| `sfx` | `[{ at, type, label, gain }]`, with types `whoosh`, `riser`, `impact`, `thud`, `click` and `tick`. A negative `at` starts the sound in the previous shot. |
| `quiet`, `music` | `quiet: 0.8` silences everything for 0.8 s before this shot. `music: 'drop'` mutes only the music during the shot. |
| `ui`, `steps`, `cursor` | For the `ui` scene: `{ title, field, toggle }`, and the steps `type`, `move`, `click` and `result`. |
| `count`, `countAt`, `countFor`, `prefix`, `suffix` | For the `counter` scene, which counts up and then holds. |
| `fast`, `offbeat`, `hit` | Exemptions from the reading and beat checks, and the offset of the action inside the shot. |

Each scene is a function in `scenes` in film.js that takes `(ctx, shot, localTime, palette)` and draws on a 1600 × 900 picture. Add your own scenes there for product footage, screenshots or 3D renders. Keep each one a pure function of time so scrubbing and export stay exact.

## Play, check and export

Open [demo.html](assets/demo.html) from disk, with film.js and board.js beside it. The canvas is 1080 × 1350: the picture on top, and below it the breakdown from the original film. The breakdown shows the moves used, the rule and source for the current cut, the sound cues, a filmstrip, a stacked timeline, and a waveform drawn from the same mix you hear. The **Breakdown** button switches to the 1600 × 900 picture alone. The side panel lists the shots and the lint notes.

- **Record WebM** plays the film once in real time and saves video and sound together.
- **Save WAV** renders the mix offline, sample-exact.
- **Frame-exact export:** load `demo.html?capture=1` (add `&hud=0` for the picture alone) in a headless browser. Wait for `window.ready`, call `player.renderAt(i / Film.FPS)` for each frame, and read the canvas. Then combine with ffmpeg: `ffmpeg -framerate 30 -i frame%04d.png -i tern.wav -c:v libx264 -pix_fmt yuv420p -c:a aac -shortest tern.mp4`.

Run the tests with `node --test skills/launch-film-edit/assets/film.test.mjs`. They cover the timing, the J-cut lead, the silence, the match and carry math, and each lint rule.

## Report honestly

Say which checks you ran: the lint, a muted viewing, a viewing with sound, the frame steps across each cut. Do not claim you heard a mix you did not play. Keep the client's product, claims and brand. Change the cuts.

The method, the 22 references and the GetHookd breakdown come from [@beegnyc](https://x.com/beegnyc/status/2134363157141582132), and each move links to the tutorial it names. Tern, its copy and its mark are fictional. They do not copy GetHookd's film, logo or claims.
