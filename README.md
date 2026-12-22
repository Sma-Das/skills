# Skills

Agent skills for building and refining software: interface polish, restyles in the design language of sites people admire, motion, a small Go and Svelte stack with charts, architecture for long-running tools, and parallel research. Each skill keeps your own product, data, framework and brand.

[![skills.sh](https://skills.sh/b/Sma-Das/skills)](https://skills.sh/Sma-Das/skills)

## Install

```sh
npx skills add Sma-Das/skills
```

The installer asks which skills to add and which coding agents to add them to. To skip choosing skills, name them:

```sh
npx skills add Sma-Das/skills --skill little-touches morphing-icons
npx skills add Sma-Das/skills --skill '*'    # every skill
```

The skills follow the [Agent Skills format](https://agentskills.io/), so they work with Claude Code, Codex, Cursor and other agents that support it. Once a skill is installed, ask for it by name ("Use little-touches to ...") or describe the task and let the agent pick it.

## Pick a skill

| I want to | Skill |
| --- | --- |
| **Improve an interface I already have** | |
| Fix typography, icons, control sizes, narrow panes and interaction states without changing the look | [interface-polish](#interface-polish) |
| Add small details: things that travel, labels that morph, numbers that slide, cared-for empty states | [little-touches](#little-touches) |
| Make icons morph into each other (menu to close, play to pause) | [morphing-icons](#morphing-icons) |
| **Restyle in a reference design language** | |
| Dashed column grid, one coral-red, mono labels, reactive dash field | [xyne-style](#xyne-style) |
| Black, white and lime bands, pastel cards, a turning card ring, isometric drawings | [bendingspoons-style](#bendingspoons-style) |
| Grey-on-grey cards, one indigo, a hero with an orbiting comet | [stitch-loop-style](#stitch-loop) |
| A product page with copyable commands, live previews and demo/code switches | [cloudflare-artifacts-style](#cloudflare-artifacts-style) |
| Architectural graph paper, corner squares, generative hero sheet, halftone plates and matrix explorer | [voyager-style](#voyager-style) |
| **Add motion** | |
| An orbiting comet, overlapping entrances, cards that tip up, a docking header | [stitch-loop-motion](#stitch-loop) |
| A short product film made from a field of moving characters | [glyph-stream-motion](#glyph-stream-motion) |
| A launch film edited from a shot list, with matching sound and a lint for the cuts | [launch-film-edit](#launch-film-edit) |
| Sound motion decisions: curves, springs, interruption, FLIP, reduced motion | [hairline-motion](#hairline) |
| **Build a data app with the Hairline family** | |
| Flat, typography-led UI with dark and light themes and palettes | [hairline-ui](#hairline) |
| A Go API with an embedded Svelte UI, scaffolded with tests and CI | [hairline-stack](#hairline) |
| Hand-built SVG charts: shares, comparisons, trends, treemaps, heatmaps | [hairline-charts](#hairline) |
| **Architect a long-running tool** | |
| Daemons and CLIs that survive disconnects and restarts and that agents can drive | [rex-architecture](#rex-architecture) |
| **Coordinate multiple agents** | |
| Split a large task across agents or check the evidence behind a research report | [agent-swarm](#agent-swarm) |
| **Teach an agent from references** | |
| Turn tutorials and breakdowns into rule cards an agent can apply | [taste-from-references](#taste-from-references) |

Style skills apply a visual language to your product. None of them copy the source's logo, product names, photography or copy, and every specimen uses a fictional product.

## Improve an existing interface

### interface-polish

[interface-polish](skills/interface-polish/SKILL.md) improves an existing app's typography, icons, control geometry, pane responsiveness, interaction states and motion. It keeps the product's visual identity.

> Use interface-polish to improve this app's typography, controls, and narrow-pane behavior without changing its visual identity.

```sh
npx skills add Sma-Das/skills --skill interface-polish
```

### little-touches

[little-touches](skills/little-touches/SKILL.md) adds small, organic details to an existing interface. Elements travel instead of being replaced, labels and icons morph, commas slide as numbers grow, explainers show the thing you tapped, and edge states get the same care as full ones. Bigger moments of delight go where they are rare.

The guidance comes from [Benji Taylor](https://x.com/benjitaylor)'s posts and essays on product craft, and each pattern in the [catalog](skills/little-touches/references/catalog.md) links to its source. The skill also includes web [recipes](skills/little-touches/references/recipes.md), dependency-free helpers ([touches.js](skills/little-touches/assets/touches.js)) and a live demo.

> Use little-touches to find the moments in our send flow that deserve small details, and build them.

```sh
npx skills add Sma-Das/skills --skill little-touches
```

| Light | Dark |
| --- | --- |
| ![Little touches specimen, light](skills/little-touches/assets/specimen-light.png) | ![Little touches specimen, dark](skills/little-touches/assets/specimen-dark.png) |

### morphing-icons

[morphing-icons](skills/morphing-icons/SKILL.md) builds icons that morph into one another by moving three SVG lines, following Benji Taylor's [Morphing icons with Claude](https://benji.org/morphing-icons-with-claude). Menu becomes close, play becomes pause, and arrows and chevrons turn instead of warping. It includes:

- a dependency-free spring engine with 22 icons that pairs lines by least travel and handles interruptions
- a React wrapper and a Motion-based variant
- a sequencer page with slow motion and frame strips
- a script that audits every transition for pinching and clipping

> Use morphing-icons to turn our hamburger menu into a close icon and our play button into pause.

```sh
npx skills add Sma-Das/skills --skill morphing-icons
```

![Morphing icon filmstrips: menu to cross, arrow turning, play to pause](skills/morphing-icons/assets/filmstrips.png)

## Restyle in a reference design language

### xyne-style

[xyne-style](skills/xyne-style/SKILL.md) restyles a product or marketing UI in the design language of [xyne.ai](https://xyne.ai/): dashed column rules on a 2/4/6 column grid, one coral-red used for fills and marks, a wide-set highlight word in each heading, Geist Mono uppercase labels, flat tiles on a cool grey band, hairline hatch and stream-connector textures, and dash illustrations. It ships tokens and components ([xyne.css](skills/xyne-style/assets/xyne.css)), a derived dark theme, a specimen page, and these reactive elements:

- a hero dash field that follows the cursor or finger, with a response curve measured from the source
- a scroll-progress section rail
- glyph cards that light up around the pointer
- comparison bars linked to a counting stat card
- layered diagrams with animated connectors

The source page fails WCAG AA in several places, so the tokens keep the vivid red for fills and large text and use a darker red for small text. `data-fidelity="exact"` restores the original values.

> Use xyne-style to restyle this landing page and keep our logo and copy.

```sh
npx skills add Sma-Das/skills --skill xyne-style
```

| Light | Dark |
| --- | --- |
| ![Xyne style specimen hero, light](skills/xyne-style/assets/specimen-light.png) | ![Xyne style specimen hero, dark](skills/xyne-style/assets/specimen-dark.png) |
| ![Xyne style feature tiles, light](skills/xyne-style/assets/cards-light.png) | ![Xyne style feature tiles, dark](skills/xyne-style/assets/cards-dark.png) |
| ![Xyne style comparison bars and stat card](skills/xyne-style/assets/bars-light.png) | ![Xyne style layered diagram with stream connectors](skills/xyne-style/assets/diagram-light.png) |

### bendingspoons-style

[bendingspoons-style](skills/bendingspoons-style/SKILL.md) restyles a product or marketing site in the design language of [bendingspoons.com](https://bendingspoons.com/): full-bleed black, white and lime bands, Instrument Sans display type with one or two words in Instrument Serif italic, very round pastel cards that glow in their own colour, black cards with wireframe illustrations, pill buttons and a glass nav. It ships tokens and components ([bendingspoons.css](skills/bendingspoons-style/assets/bendingspoons.css)), a derived dark theme, a specimen page, and these moving parts:

- a hero ring of twelve cards that turns once a minute, with geometry and timing read from the source
- statement text that comes into focus letter by letter as you scroll
- figures that rise in, and a footer wordmark that slides out from behind its rule
- a nav that switches colour to match the band under it
- a centred carousel built on native scroll snapping
- isometric line illustrations drawn from short scene descriptions by a small renderer, with a [guide](skills/bendingspoons-style/references/isometric.md) for drawing any subject

The source page fails WCAG AA on card bullets and footer labels, so the tokens darken them. `data-fidelity="exact"` restores the original values.

> Use bendingspoons-style to rebuild our home page with our own products, name, and copy.

```sh
npx skills add Sma-Das/skills --skill bendingspoons-style
```

| Light | Dark |
| --- | --- |
| ![Bending Spoons style pastel cards, light](skills/bendingspoons-style/assets/specimen-light.png) | ![Bending Spoons style pastel cards, dark](skills/bendingspoons-style/assets/specimen-dark.png) |
| ![Bending Spoons style hero with the card ring](skills/bendingspoons-style/assets/hero.png) | ![Bending Spoons style black cards with wireframe illustrations](skills/bendingspoons-style/assets/systems.png) |
| ![Bending Spoons style lime band with the feature card](skills/bendingspoons-style/assets/accent.png) | ![Bending Spoons style carousel](skills/bendingspoons-style/assets/talks.png) |
| ![Bending Spoons style statement text coming into focus](skills/bendingspoons-style/assets/statement.png) | ![Bending Spoons style isometric scenes on black](skills/bendingspoons-style/assets/isometric-dark.png) |
| ![Bending Spoons style isometric scenes on lime](skills/bendingspoons-style/assets/isometric-lime.png) | ![Bending Spoons style isometric scenes on white](skills/bendingspoons-style/assets/isometric-light.png) |

### Stitch Loop

Two skills taken from the design of [stitch.google.com/loop](https://stitch.google.com/loop). Use the motion on its own, or both together for the full look.

| Skill | What it provides | Companion |
| --- | --- | --- |
| [stitch-loop-motion](skills/stitch-loop-motion/SKILL.md) | The motion only: a comet that orbits a track with a tapered ribbon of light and pulsing checkpoints, overlapping entrance choreography, cards that tip up out of the page, reels and step rails on one clock, a morphing card strip whose arriving card assembles itself, and a docking header | Independent. Works on any visual system |
| [stitch-loop-style](skills/stitch-loop-style/SKILL.md) | The look: grey-on-grey cards, one sans at weight 400, mono labels, one indigo, aurora light kept to glass and glows, a hero where the product name is set huge with its round letters drawn as the orbit, and a derived dark theme | Ships a synced copy of the motion files |

Every timing, curve and distance was read from the source's CSS and scripts and is listed in the [motion catalog](skills/stitch-loop-motion/references/catalog.md). The orbit's checkpoint pulses are timed from its easing curve, and [orbit.test.mjs](skills/stitch-loop-motion/assets/js/orbit.test.mjs) checks the track and the schedule against the source.

> Use stitch-loop-motion to put an orbit around our sign-up button and make the dashboard cards enter like Stitch Loop.
>
> Use stitch-loop-style to rebuild our landing page with our name, features, and copy.

```sh
npx skills add Sma-Das/skills --skill stitch-loop-motion stitch-loop-style
```

![Stitch Loop orbit, four frames a quarter lap apart](skills/stitch-loop-motion/assets/orbit-filmstrip.png)

| Light | Dark |
| --- | --- |
| ![Stitch Loop style hero, light](skills/stitch-loop-style/assets/specimen-light.png) | ![Stitch Loop style hero, dark](skills/stitch-loop-style/assets/specimen-dark.png) |
| ![Stitch Loop style glass strip, light](skills/stitch-loop-style/assets/goals-light.png) | ![Stitch Loop style glass strip, dark](skills/stitch-loop-style/assets/goals-dark.png) |
| ![Stitch Loop style agent cards, the hovered one widened with its chart](skills/stitch-loop-style/assets/agents-light.png) | ![Stitch Loop style chapters with a step rail](skills/stitch-loop-style/assets/chapters-light.png) |

### cloudflare-artifacts-style

[cloudflare-artifacts-style](skills/cloudflare-artifacts-style/SKILL.md) brings the layout and interactions of [Cloudflare Artifacts](https://artifacts.cloudflare.app/) to a product page. Copy a command from the hero, create a preview in the feature grid, then switch between a working demo and its setup code. The [design reference](skills/cloudflare-artifacts-style/references/measurements.md) covers the 32px grid, responsive layouts, type and animation timings.

The [Tidewater specimen](skills/cloudflare-artifacts-style/assets/specimen.html) uses a fictional preview service and original illustrations.

> Use cloudflare-artifacts-style to build a product page for our CLI with copyable install commands and a live preview grid.

```sh
npx skills add Sma-Das/skills --skill cloudflare-artifacts-style
```

| Quickstart | Interactive features |
| --- | --- |
| ![Tidewater setup commands on graph paper](skills/cloudflare-artifacts-style/assets/specimen.png) | ![Interactive preview, route and change examples](skills/cloudflare-artifacts-style/assets/features.png) |

[Mobile layout](skills/cloudflare-artifacts-style/assets/mobile.png)

### voyager-style

[voyager-style](skills/voyager-style/SKILL.md) restyles a research launch or technical showcase page in the design language and generative motion of [OpenAI Voyager](https://openai.com/index/voyager/): centered 24px graph paper with opaque reading panels, full-bleed hairline rules pinned by `7 × 7px` square registration marks, deep-teal ink with cyan and acid-lime accents, and native light and dark themes. It ships tokens and components ([voyager.css](skills/voyager-style/assets/voyager.css)), a [Helios specimen](skills/voyager-style/assets/specimen.html), and these moving parts:

- an interactive Canvas hero sheet ([hero-sheet.js](skills/voyager-style/assets/js/hero-sheet.js)) with a 5-phase draw-in (`0–7s`), 25-second quintic panel morphing, radial ray fan, cyan-to-lime fluid contour plume, orbital rings, stipple field, and draggable square nodes with a `1.25s` spring return
- four generative ruled section dividers (`helix`, `waveform`, `flow`, `vortex`) in [dividers.js](skills/voyager-style/assets/js/dividers.js)
- a 3-over-4 hairline capability grid with 8 interruptible mechanical halftone SVG hover plates ([plates.js](skills/voyager-style/assets/js/plates.js), [hover-plates.md](skills/voyager-style/references/hover-plates.md)) and a paper-curtain visual tour drawer
- a rotating testimonial wash card with sliding pointer, sticky chapter bar with reading progress rule, accessible before/after comparison slider, and 6-checkpoint pass-rate pixel matrix explorer with a `15 × 15` magnified loupe

In dark mode, the source's lime button hover (`#638d36`) sits below WCAG AA with white text, so the token defaults to `#496d24`; `data-fidelity="exact"` restores the source value.

> Use voyager-style to build a launch page for our frontier research program with the generative hero sheet, halftone capability cards, and interactive pass-rate matrix.

```sh
npx skills add Sma-Das/skills --skill voyager-style
```

| Light | Dark |
| --- | --- |
| ![Voyager style specimen hero, light](skills/voyager-style/assets/specimen-light.png) | ![Voyager style specimen hero, dark](skills/voyager-style/assets/specimen-dark.png) |
| ![Voyager style halftone capability grid and hover state, light](skills/voyager-style/assets/cards-light.png) | ![Voyager style halftone capability grid and hover state, dark](skills/voyager-style/assets/cards-hover-dark.png) |
| ![Voyager style checkpoint matrix explorer and waveform divider, dark](skills/voyager-style/assets/explorer-dark.png) | [Mobile layout](skills/voyager-style/assets/mobile-light.png) |

## Add motion

The motion half of Stitch Loop is described [above](#stitch-loop), and hairline-motion is part of [Hairline](#hairline).

### glyph-stream-motion

[glyph-stream-motion](skills/glyph-stream-motion/SKILL.md) builds a short product film from a field of moving characters. The brackets pick out a tile, the tile joins a stack of turning cubes, and the rows stretch into streamers that carry orange bars across the screen. A circle opens through the streamers to bring back the rays from the first shot.

The [motion catalog](skills/glyph-stream-motion/references/catalog.md) follows the [reference film](https://x.com/i/status/2133571424124338343) frame by frame. The [Canvas demo](skills/glyph-stream-motion/assets/demo.html) uses a fictional product, Lattice. Bring your own copy and change the timing on one clock.

> Use glyph-stream-motion to turn our launch copy into a 20-second film. Keep the cube turn and let the streamers carry the eye across the frame.

```sh
npx skills add Sma-Das/skills --skill glyph-stream-motion
```

![Twelve frames of the Lattice film, from the construction grid through the cube turn and streamers to the closing mark](skills/glyph-stream-motion/assets/filmstrip.png)

### launch-film-edit

[launch-film-edit](skills/launch-film-edit/SKILL.md) edits a product launch film so motion and sound carry across the cuts. You write the film as a list of shots instead of using a timeline. Each shot names the move that justifies its cut: a match cut, a beat cut, a J-cut, silence before the reveal, the click and the result, a held end card. The [moves](skills/launch-film-edit/references/moves.md) cover 22 references from [@beegnyc's thread](https://x.com/beegnyc/status/2134363157141582132). Each one says what breaks without it, when to skip it, and how to spot the problem in a draft.

[film.js](skills/launch-film-edit/assets/film.js) draws any frame from the shot list, with the split-screen editing breakdown from the original film under the picture. It generates the matching sound, records WebM, renders WAV, and lints the cut against the rules. The [Tern demo](skills/launch-film-edit/assets/demo.html) is a 35-second film for a fictional notes app that passes every check.

> Use launch-film-edit to turn this script into a 30-second launch film. Match the opening circle, drop the sound before the reveal, and make it pass the lint.

```sh
npx skills add Sma-Das/skills --skill launch-film-edit
```

![Eight frames of the Tern film with the editing breakdown under each](skills/launch-film-edit/assets/filmstrip.jpg)

## Hairline

The Hairline family provides flat, typography-led interfaces, a small Go and Svelte stack, hand-built SVG charts, and restrained motion. Use its skills on their own or together.

| Skill | What it provides | Companion |
| --- | --- | --- |
| [hairline-ui](skills/hairline-ui/SKILL.md) | Flat layouts, typography, accessible controls, dark and light themes, seven palettes, and a custom palette generator | Independent |
| [hairline-stack](skills/hairline-stack/SKILL.md) | Go API with an embedded Svelte 5 and Vite UI, a dashboard or analysis workspace, sample data, tests, a Dockerfile and a CI scaffold | Install hairline-ui alongside it |
| [hairline-charts](skills/hairline-charts/SKILL.md) | SVG share and signed comparison charts, linked rankings, trends, scatter, treemap and calendar heatmap | Install hairline-ui alongside it |
| [hairline-motion](skills/hairline-motion/SKILL.md) | Motion decisions, curves, springs, interruption handling, FLIP and reduced motion | Independent |

Palettes include copper-orange, sky blue, leaf green, red-coral, gold, violet, and monochrome chrome with vivid categorical colors. Dark and light themes share semantic tokens, and a generator creates custom palettes and checks their contrast.

The analysis workspace combines DM Sans display type, optional related color families, a normalized share chart or signed two-group comparison, linked keyboard and touch inspection, a responsive filter rail, source and coverage notes, shareable view state, and SVG and PNG exports.

> Use hairline-ui to design an inventory dashboard. Recommend a palette that suits the product.
>
> Use hairline-stack to scaffold a Go and Svelte app for project planning.
>
> Use hairline-charts to show monthly totals and a running total.
>
> Use hairline-motion to make this drawer interruptible and respect reduced motion.

```sh
npx skills add Sma-Das/skills --skill hairline-ui hairline-stack hairline-charts hairline-motion
```

Previews use generated, fictional data.

| Dark | Light |
| --- | --- |
| ![Analysis workspace, dark](skills/hairline-stack/references/analysis-dark.png) | ![Analysis workspace, light](skills/hairline-stack/references/analysis-light.png) |
| ![Hairline UI, dark theme](skills/hairline-ui/assets/specimen-dark.png) | ![Hairline UI, light theme](skills/hairline-ui/assets/specimen-light.png) |
| ![SVG charts, dark theme](skills/hairline-charts/assets/specimen-dark.png) | ![SVG charts, light theme](skills/hairline-charts/assets/specimen-light.png) |

[Mobile workspace](skills/hairline-stack/references/analysis-mobile.png) · [Signed comparison](skills/hairline-stack/references/comparison-dark.png)

## Architect a long-running tool

### rex-architecture

[rex-architecture](skills/rex-architecture/SKILL.md) applies the architecture behind [Rex](https://superlogical.com/rex), Superlogical's terminal multiplexer, to your own daemons, session servers, agent runners and CLIs. A server owns all state and clients are disposable replicas. Clients attach with a snapshot and then follow the raw stream, resuming from an exact byte offset after a disconnect. Control frames go into the stream only at parser-safe points. Events carry gapless sequence numbers, the API describes itself and translates for older clients, and upgrades hand off a lock instead of racing.

The [pattern catalog](skills/rex-architecture/references/patterns.md) gives each technique with its test and its trap, and [agent-cli.md](skills/rex-architecture/references/agent-cli.md) lists what makes a CLI easy for coding agents to drive. [streamsync](skills/rex-architecture/assets/streamsync/README.md) is a small, dependency-free Go package with tests for the parts that are easy to get wrong. Rex is closed source and none of its code is here. The evidence and the method are in [research/rex](research/rex/analysis.md).

> Use rex-architecture so our dev servers keep running when the terminal closes and several windows can follow the same logs.
>
> Use rex-architecture to make our deploy CLI easy for Claude Code to drive without polling.

```sh
npx skills add Sma-Das/skills --skill rex-architecture
```

## Coordinate multiple agents

### agent-swarm

[agent-swarm](skills/agent-swarm/SKILL.md) divides a large task into independent assignments, gives each agent its own notebook and combines the results. In research mode, separate agents check each claim against its sources. The report flags unanswered questions and leaves out claims that failed verification.

The instructions use Grok's `spawn_subagent` and `get_command_or_subagent_output` tools. Other hosts need equivalent tools. The host's limits determine how many agents can run at once and whether they can delegate further.

> Use agent-swarm to compare the migration guides for each major version of our framework. Cite the guide for each breaking change and flag any versions you couldn't verify.

```sh
npx skills add Sma-Das/skills --skill agent-swarm
```

## Teach an agent from references

### taste-from-references

[taste-from-references](skills/taste-from-references/SKILL.md) teaches an agent judgment from the tutorials and breakdowns you would give a human apprentice. It groups references under the questions they answer, studies each choice with the thread's prompt, and saves the results as rule cards. Each card says what breaks without the choice, when to skip it, how to spot the problem, and how to check it in code. launch-film-edit is a worked example.

> Use taste-from-references to study these 15 typography videos and save what they teach as a skill.

```sh
npx skills add Sma-Das/skills --skill taste-from-references
```

## Try the demos

Three demos open straight from disk. The rest load ES modules, which browsers block on `file://`, so serve the `skills/` folder over HTTP:

```sh
python3 -m http.server --directory skills 8000
```

Then open `http://localhost:8000/` plus the path in the table. Keep sibling skill folders together, because some demos import files from a neighbouring skill.

| Demo | Path under `skills/` | Opens from disk |
| --- | --- | --- |
| Hairline UI specimen | `hairline-ui/assets/specimen.html` | Yes |
| Cloudflare Artifacts specimen | `cloudflare-artifacts-style/assets/specimen.html` | Yes |
| Glyph stream film | `glyph-stream-motion/assets/demo.html` | Yes |
| Hairline charts specimen | `hairline-charts/assets/specimen.html` | No |
| Hairline motion demo | `hairline-motion/assets/demo.html` | No |
| Little touches demo | `little-touches/assets/demo.html` | No |
| Morphing icons sequencer | `morphing-icons/assets/sequencer.html` | No |
| Xyne specimen | `xyne-style/assets/specimen.html` | No |
| Bending Spoons specimen | `bendingspoons-style/assets/specimen.html` | No |
| Bending Spoons isometric scenes | `bendingspoons-style/assets/isometric.html` | No |
| Stitch Loop motion demo | `stitch-loop-motion/assets/demo.html` | No |
| Stitch Loop style specimen | `stitch-loop-style/assets/specimen.html` | No |
| Voyager style specimen | `voyager-style/assets/specimen.html` | No |

## Repository layout

```text
skills/<name>/
  SKILL.md            instructions the agent reads; its description decides when the skill loads
  references/         longer guides the skill points to
  assets/             CSS, JS, demos, specimens and screenshots
  scripts/            helpers such as scaffolders, palette checks and audits
  evals/evals.json    sample prompts and expected results (some skills)
  agents/openai.yaml  display name and default prompt for Codex
research/             source studies behind some skills
scripts/              repository checks
```

## Development

Run the repository checks before opening a pull request:

```sh
node scripts/check.mjs
node --test scripts/analysis.test.mjs skills/hairline-charts/assets/js/layout.test.mjs
node skills/hairline-ui/scripts/palette.mjs --all
node --test skills/morphing-icons/assets/js/icons.test.mjs
node skills/morphing-icons/scripts/audit.mjs --strict
node --test skills/bendingspoons-style/assets/js/iso.test.mjs
node --test skills/stitch-loop-motion/assets/js/orbit.test.mjs
node --test skills/glyph-stream-motion/assets/engine.test.mjs
node --test skills/launch-film-edit/assets/film.test.mjs
node --test skills/voyager-style/assets/js/hero-sheet.test.mjs
(cd skills/rex-architecture/assets/streamsync && test -z "$(gofmt -l .)" && go vet ./... && go test -race ./...)
```

`check.mjs` finds every folder in `skills/`, validates its `SKILL.md` front matter, checks that `agents/openai.yaml` exists (not its contents), checks that the README links the skill, checks every local Markdown link, and checks that shared motion files haven't drifted between skills.

To test the Hairline scaffold, generate an app from the repository root and run its own checks. It needs Node 22 and Go 1.22 or newer. The scaffold refuses to write into a folder that isn't empty.

```sh
bash skills/hairline-stack/scripts/scaffold.sh /tmp/hairline-example example.com/hairline-example "Example dashboard"
cd /tmp/hairline-example/web/ui && npm install && npm test && npm run build
cd ../.. && go vet ./... && go test ./...
```

For the analysis workspace, run this from the repository root. It needs hairline-ui and hairline-charts next to hairline-stack.

```sh
bash skills/hairline-stack/scripts/scaffold.sh --layout analysis /tmp/hairline-analysis example.com/hairline-analysis "Example analytics"
```

Commit the generated npm lockfile, then use `npm ci` for later installs. CI runs all of these checks on every push and pull request.

### Adding a skill

1. Create `skills/<name>/SKILL.md` with `name: <name>` and a one-line, double-quoted `description`.
2. Write the description as a trigger. Agents read only the description when deciding which skill to load. Say what the skill does in one sentence, then `Use when` with the requests and situations that should load it, then `Not for` with the nearby cases another skill handles better. Name brands and sites the user might mention. Keep it under 1024 characters.
3. Add `agents/openai.yaml` with an `interface` block holding `display_name` and `short_description`, and optionally a `default_prompt`.
4. Add the skill to [Pick a skill](#pick-a-skill) and give it a section with an example prompt and its install command. The section must contain a visible Markdown link to `skills/<name>/SKILL.md`, not just an anchor, a heading or the install command.
5. Run `node scripts/check.mjs`. It fails if the description lacks `Use when` or runs over the limit, if `agents/openai.yaml` is missing, or if the README has no visible link to the skill's `SKILL.md`.

## License

Instructions, code and original assets are MIT licensed. See [LICENSE](LICENSE).

Bundled fonts use the SIL Open Font License. Keep the license file with the fonts when redistributing them:

- DM Sans: [FONT-LICENSE.txt](skills/hairline-ui/assets/FONT-LICENSE.txt)
- Geist and Geist Mono: [OFL.txt](skills/glyph-stream-motion/assets/fonts/OFL.txt)
