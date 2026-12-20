# Skills

Reusable agent skills for building and refining software. Interface polish is a standalone skill. Rex architecture covers how long-running tools hold state and talk to clients and agents. Hairline is a related family of design, stack, chart, and motion skills within this collection. Choose the skills that fit the project and keep your own product, data, framework, and brand colors.

[![skills.sh](https://skills.sh/b/Sma-Das/skills)](https://skills.sh/Sma-Das/skills)

## Install

```sh
npx skills add Sma-Das/skills
```

Choose the skills and coding agents when prompted. To select all skills:

```sh
npx skills add Sma-Das/skills --skill '*'
```

## Skills

### Interface polish

[interface-polish](skills/interface-polish/SKILL.md) improves an existing app's typography, icons, control geometry, pane responsiveness, interaction states, and motion. It preserves the product's visual identity and works independently of Hairline.

```sh
npx skills add Sma-Das/skills --skill interface-polish
```

### Little touches

[little-touches](skills/little-touches/SKILL.md) adds small, organic details to an existing interface. Elements travel instead of being replaced, labels and icons morph, commas slide as numbers grow, explainers show the thing you tapped, and edge states get the same care as full ones. Bigger moments of delight go where they are rare. The guidance comes from [Benji Taylor](https://x.com/benjitaylor)'s posts and essays on product craft. Each pattern in the [catalog](skills/little-touches/references/catalog.md) links to its source. The skill also includes web [recipes](skills/little-touches/references/recipes.md), dependency-free helpers ([touches.js](skills/little-touches/assets/touches.js)), and a live specimen.

```sh
npx skills add Sma-Das/skills --skill little-touches
```

| Light | Dark |
| --- | --- |
| ![Little touches specimen, light](skills/little-touches/assets/specimen-light.png) | ![Little touches specimen, dark](skills/little-touches/assets/specimen-dark.png) |

### Rex architecture

[rex-architecture](skills/rex-architecture/SKILL.md) applies the architecture behind [Rex](https://superlogical.com/rex), Superlogical's terminal multiplexer, to your own daemons, session servers, agent runners and CLIs. A server owns all state and clients are disposable replicas. Clients attach with a snapshot and then follow the raw stream, resuming from an exact byte offset after a disconnect. Control frames go into the stream only at parser-safe points. Events carry gapless sequence numbers, the API describes itself and translates for older clients, and upgrades hand off a lock instead of racing. The [pattern catalog](skills/rex-architecture/references/patterns.md) gives each technique with its test and its trap, and [agent-cli.md](skills/rex-architecture/references/agent-cli.md) lists what makes a CLI easy for coding agents to drive.

[streamsync](skills/rex-architecture/assets/streamsync/README.md) is a small Go package with tests for the parts that are easy to get wrong: a parser-state tracker, a resumable backlog, a mux that splices nonce-tagged control frames at safe points, and an event log with snapshot watermarks. It has no dependencies, so copy the files you need. Rex is closed source and none of its code is here. The evidence and the method are in [research/rex](research/rex/analysis.md).

```sh
npx skills add Sma-Das/skills --skill rex-architecture
```

### Cloudflare Artifacts style

[cloudflare-artifacts-style](skills/cloudflare-artifacts-style/SKILL.md) brings the layout and interactions of [Cloudflare Artifacts](https://artifacts.cloudflare.app/) to a product page. Copy a command from the hero, create a preview in the feature grid, then switch between a working demo and its setup code. The [design reference](skills/cloudflare-artifacts-style/references/measurements.md) covers the 32px grid, responsive layouts, type and animation timings.

The [Tidewater specimen](skills/cloudflare-artifacts-style/assets/specimen.html) uses a fictional preview service and original illustrations. Open it directly with [artifacts.css](skills/cloudflare-artifacts-style/assets/artifacts.css) and [artifacts.js](skills/cloudflare-artifacts-style/assets/artifacts.js) beside it.

```sh
npx skills add Sma-Das/skills --skill cloudflare-artifacts-style
```

| Quickstart | Interactive features |
| --- | --- |
| ![Tidewater setup commands on graph paper](skills/cloudflare-artifacts-style/assets/specimen.png) | ![Interactive preview, route and change examples](skills/cloudflare-artifacts-style/assets/features.png) |

[Mobile layout](skills/cloudflare-artifacts-style/assets/mobile.png)

### Xyne style

[xyne-style](skills/xyne-style/SKILL.md) restyles a product or marketing UI in the design language of [xyne.ai](https://xyne.ai/): dashed column rules on a 2/4/6 column grid, one coral-red used for fills and marks, a wide-set highlight word in each heading, Geist Mono uppercase labels, flat tiles on a cool grey band, hairline hatch and stream-connector textures, and dash illustrations. It ships tokens and components ([xyne.css](skills/xyne-style/assets/xyne.css)), a derived dark theme, a specimen page, and these reactive elements:

- a hero dash field that follows the cursor or finger, with a response curve measured from the source
- a scroll-progress section rail
- glyph cards that light up around the pointer
- comparison bars linked to a counting stat card
- layered diagrams with animated connectors The source page fails WCAG AA in several places, so the tokens keep the vivid red for fills and large text and use a darker red for small text. `data-fidelity="exact"` restores the original values. The skill applies the visual language to your own product. It doesn't copy Xyne's logo, product names, or copy.

```sh
npx skills add Sma-Das/skills --skill xyne-style
```

| Light | Dark |
| --- | --- |
| ![Xyne style specimen hero, light](skills/xyne-style/assets/specimen-light.png) | ![Xyne style specimen hero, dark](skills/xyne-style/assets/specimen-dark.png) |
| ![Xyne style feature tiles, light](skills/xyne-style/assets/cards-light.png) | ![Xyne style feature tiles, dark](skills/xyne-style/assets/cards-dark.png) |
| ![Xyne style comparison bars and stat card](skills/xyne-style/assets/bars-light.png) | ![Xyne style layered diagram with stream connectors](skills/xyne-style/assets/diagram-light.png) |

### Bending Spoons style

[bendingspoons-style](skills/bendingspoons-style/SKILL.md) restyles a product or marketing site in the design language of [bendingspoons.com](https://bendingspoons.com/): full-bleed black, white, and lime bands, Instrument Sans display type with one or two words in Instrument Serif italic, very round pastel cards that glow in their own colour, black cards with wireframe illustrations, pill buttons, and a glass nav. It ships tokens and components ([bendingspoons.css](skills/bendingspoons-style/assets/bendingspoons.css)), a derived dark theme, a specimen page, and these moving parts:

- a hero ring of twelve cards that turns once a minute, with geometry and timing read from the source
- statement text that comes into focus letter by letter as you scroll
- figures that rise in, and a footer wordmark that slides out from behind its rule
- a nav that switches colour to match the band under it
- a centred carousel built on native scroll snapping
- isometric line illustrations drawn from short scene descriptions by a small renderer, with a [guide](skills/bendingspoons-style/references/isometric.md) for drawing any subject

The source page fails WCAG AA on card bullets and footer labels, so the tokens darken them. `data-fidelity="exact"` restores the original values. The skill applies the visual language to your own product. It doesn't copy Bending Spoons' logo, product names, photography, or copy.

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

Every timing, curve, and distance was read from the source's CSS and scripts and is listed in the [motion catalog](skills/stitch-loop-motion/references/catalog.md). The orbit's checkpoint pulses are timed from its easing curve, and [orbit.test.mjs](skills/stitch-loop-motion/assets/js/orbit.test.mjs) checks the track and the schedule against the source. The skills apply the language to your own product. They don't copy Google's logo, letterforms, product names, or copy. The specimen uses a fictional product.

```sh
npx skills add Sma-Das/skills --skill stitch-loop-motion
npx skills add Sma-Das/skills --skill stitch-loop-style
```

![Stitch Loop orbit, four frames a quarter lap apart](skills/stitch-loop-motion/assets/orbit-filmstrip.png)

| Light | Dark |
| --- | --- |
| ![Stitch Loop style hero, light](skills/stitch-loop-style/assets/specimen-light.png) | ![Stitch Loop style hero, dark](skills/stitch-loop-style/assets/specimen-dark.png) |
| ![Stitch Loop style glass strip, light](skills/stitch-loop-style/assets/goals-light.png) | ![Stitch Loop style glass strip, dark](skills/stitch-loop-style/assets/goals-dark.png) |
| ![Stitch Loop style agent cards, the hovered one widened with its chart](skills/stitch-loop-style/assets/agents-light.png) | ![Stitch Loop style chapters with a step rail](skills/stitch-loop-style/assets/chapters-light.png) |

### Glyph stream motion

[glyph-stream-motion](skills/glyph-stream-motion/SKILL.md) builds a short product film from a field of moving characters. The brackets pick out a tile, the tile joins a stack of turning cubes, and the rows stretch into streamers that carry orange bars across the screen. A circle opens through the streamers to bring back the rays from the first shot.

The [motion catalog](skills/glyph-stream-motion/references/catalog.md) follows the [reference film](https://x.com/i/status/2133571424124338343) frame by frame. The [Canvas demo](skills/glyph-stream-motion/assets/demo.html) opens directly from disk. It uses a fictional product, Lattice. Bring your own copy and change the timing on one clock.

```sh
npx skills add Sma-Das/skills --skill glyph-stream-motion
```

![Twelve frames of the Lattice film, from the construction grid through the cube turn and streamers to the closing mark](skills/glyph-stream-motion/assets/filmstrip.png)

### Morphing icons

[morphing-icons](skills/morphing-icons/SKILL.md) builds icons that morph into one another by moving three SVG lines, following Benji Taylor's [Morphing icons with Claude](https://benji.org/morphing-icons-with-claude). Menu becomes close, play becomes pause, and arrows and chevrons turn instead of warping. It includes:

- a dependency-free spring engine with 22 icons that pairs lines by least travel and handles interruptions
- a React wrapper and a Motion-based variant
- a sequencer page with slow motion and frame strips
- a script that audits every transition for pinching and clipping

```sh
npx skills add Sma-Das/skills --skill morphing-icons
```

![Morphing icon filmstrips: menu to cross, arrow turning, play to pause](skills/morphing-icons/assets/filmstrips.png)

### Hairline

The Hairline family provides flat, typography-led interfaces, a small Go + Svelte stack, hand-built SVG charts, and restrained motion. Use its skills individually or together.

| Skill | What it provides | Companion |
| --- | --- | --- |
| [hairline-ui](skills/hairline-ui/SKILL.md) | Flat layouts, typography, accessible controls, dark and light themes, seven palettes, and a custom palette generator | Independent |
| [hairline-stack](skills/hairline-stack/SKILL.md) | Go API with embedded Svelte 5 + Vite UI, dashboard or analysis workspace, sample data, tests, Dockerfile, and CI scaffold | Install hairline-ui alongside it |
| [hairline-charts](skills/hairline-charts/SKILL.md) | SVG share and signed comparison charts, linked rankings, trends, scatter, treemap, and calendar heatmap | Install hairline-ui alongside it |
| [hairline-motion](skills/hairline-motion/SKILL.md) | Motion decisions, curves, springs, interruption handling, FLIP, and reduced motion | Independent |

```sh
npx skills add Sma-Das/skills --skill hairline-ui hairline-stack hairline-charts hairline-motion
```

The Hairline analysis workspace combines DM Sans display typography, optional related color families, a normalized share chart or signed two-group comparison, linked keyboard/touch inspection, a responsive filter rail, source and coverage notes, shareable view state, and portable SVG/PNG exports. Bright categorical colors remain available.

The agent instructions focus on design intent, decisions, and implementation quality. Detailed recipes and reusable code are supporting resources, rather than file catalogs in the skill entry points.

The skills work with agents that support the [Agent Skills format](https://agentskills.io/). Each folder includes its instructions, references, and reusable assets.

## Use

- “Use hairline-ui to design an inventory dashboard. Recommend a palette that suits the product.”
- “Use hairline-stack to scaffold a Go and Svelte app for project planning.”
- “Use hairline-charts to show monthly totals and a running total.”
- “Use hairline-motion to make this drawer interruptible and respect reduced motion.”
- “Use xyne-style to restyle this landing page and keep our logo and copy.”
- “Use bendingspoons-style to rebuild our home page with our own products, name, and copy.”
- “Use stitch-loop-motion to put an orbit around our sign-up button and make the dashboard cards enter like Stitch Loop.”
- “Use stitch-loop-style to rebuild our landing page with our name, features, and copy.”
- “Use glyph-stream-motion to turn our launch copy into a 20-second film. Keep the cube turn and let the streamers carry the eye across the frame.”
- “Use little-touches to find the moments in our send flow that deserve small details, and build them.”
- “Use interface-polish to improve this app's typography, controls, and narrow-pane behavior without changing its visual identity.”
- “Use rex-architecture so our dev servers keep running when the terminal closes and several windows can follow the same logs.”
- “Use rex-architecture to make our deploy CLI easy for Claude Code to drive without polling.”

Bright, saturated color recommendations cover copper-orange, sky blue, leaf green, red-coral, gold, violet, and monochrome chrome with vivid categorical colors. Dark and light themes share semantic tokens; a generator creates custom palettes and checks contrast. The style does not require black and bronze.

## Hairline previews

Generated, fictional data only.

| Analysis workspace, dark | Analysis workspace, light |
| --- | --- |
| ![Analysis workspace, dark](skills/hairline-stack/references/analysis-dark.png) | ![Analysis workspace, light](skills/hairline-stack/references/analysis-light.png) |

[Mobile workspace](skills/hairline-stack/references/analysis-mobile.png) · [Signed comparison](skills/hairline-stack/references/comparison-dark.png)

| Dark | Light |
| --- | --- |
| ![Hairline UI, dark theme](skills/hairline-ui/assets/specimen-dark.png) | ![Hairline UI, light theme](skills/hairline-ui/assets/specimen-light.png) |
| ![SVG charts, dark theme](skills/hairline-charts/assets/specimen-dark.png) | ![SVG charts, light theme](skills/hairline-charts/assets/specimen-light.png) |

The interactive specimens use ES modules and must be served over HTTP. Serve the `skills/` directory on an address appropriate for your environment, then open `hairline-ui/assets/specimen.html`, `hairline-charts/assets/specimen.html`, `hairline-motion/assets/demo.html`, `xyne-style/assets/specimen.html`, `bendingspoons-style/assets/specimen.html`, `bendingspoons-style/assets/isometric.html`, `morphing-icons/assets/sequencer.html`, `little-touches/assets/demo.html`, `stitch-loop-motion/assets/demo.html`, or `stitch-loop-style/assets/specimen.html`. Keep sibling skill folders together for their relative asset imports.

## Development

```sh
node scripts/check.mjs
node --test skills/hairline-charts/assets/js/layout.test.mjs
node skills/hairline-ui/scripts/palette.mjs --all
node --test skills/morphing-icons/assets/js/icons.test.mjs
node skills/morphing-icons/scripts/audit.mjs --strict
node --test skills/bendingspoons-style/assets/js/iso.test.mjs
node --test skills/stitch-loop-motion/assets/js/orbit.test.mjs
node --test skills/glyph-stream-motion/assets/engine.test.mjs
(cd skills/rex-architecture/assets/streamsync && go vet ./... && go test -race ./...)
bash skills/hairline-stack/scripts/scaffold.sh /tmp/hairline-example example.com/hairline-example "Example dashboard"
cd /tmp/hairline-example/web/ui
npm install
npm test
npm run build
cd ../..
go vet ./...
go test ./...
```

For the analysis layout, use `bash skills/hairline-stack/scripts/scaffold.sh --layout analysis /tmp/hairline-analysis example.com/hairline-analysis "Example analytics"`. It needs the UI and charts skills installed alongside the stack skill.

The scaffold requires Node 22 and Go 1.22 or newer. Commit the generated npm lockfile, then use `npm ci` for subsequent installs. The repository workflow runs these checks on pull requests and pushes.

### Descriptions are triggers

Agents read only each skill's `description` when deciding which skill to load, so write it as a trigger. Say what the skill does in one sentence, then `Use when` with the requests, phrasings, and situations that should load it, then `Not for` with the nearby cases another skill handles better. Name brands and sites the user might mention. Keep it to one line of at most 1024 characters. `scripts/check.mjs` enforces the `Use when` clause and the length.

## License

Instructions, code, and original assets are MIT licensed; see [LICENSE](LICENSE). The bundled DM Sans font uses the SIL Open Font License; retain [FONT-LICENSE.txt](skills/hairline-ui/assets/FONT-LICENSE.txt) when redistributing it.

Geist and Geist Mono also use the SIL Open Font License. Keep [OFL.txt](skills/glyph-stream-motion/assets/fonts/OFL.txt) with the fonts.
