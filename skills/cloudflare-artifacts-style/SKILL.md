---
name: cloudflare-artifacts-style
description: "Build or restyle a landing page, SDK quickstart, or interactive product demo in the style of Cloudflare Artifacts (artifacts.cloudflare.app): a graph-paper grid, copyable command rows, an interactive feature grid, and a tabbed live example beside its setup code. Use when the user names Cloudflare Artifacts, or wants a developer-product page where visitors copy an install command, try features in place, and switch between a demo and its code. Not for dashboard or app design that doesn't want this look (use hairline-ui)."
---

# Cloudflare Artifacts style

Use [Cloudflare Artifacts](https://artifacts.cloudflare.app/) as the visual reference. Give visitors a useful action in the first screen, show individual features working, then let them try the product and see how to integrate it. Keep the user's product name, voice, data, existing routes and working controls. Draw original illustrations around the product's own objects.

Start from the [working specimen](assets/specimen.html) for a new page. It uses a fictional preview service. Keep [artifacts.css](assets/artifacts.css) and [artifacts.js](assets/artifacts.js) beside the HTML. In an existing app, port the relevant styles and interactions into its components and state model. Read [measurements](references/measurements.md) for the exact grid, type, responsive spans and motion timings.

## Reuse the specimen

- Keep the `.ta` wrapper, the inline SVG symbols used by your controls and a deferred script. Set the font and colour variables on `.ta`. The default controls have stronger contrast. Use `data-ta-palette="exact"` on that wrapper to compare the original orange and blues.
- Put sections in `.ta-shell.ta-flow`. Set `--span` and `--rows` on each `.ta-block`. Centre an even span in an even column count and an odd span in an odd count. Use `data-ta-snap` for wrapping text and `.ta-skip-1` to leave an empty row.
- Point `data-ta-copy-target` at the displayed command's ID, excluding the prompt glyph. For a longer setup prompt, target a single `<template>` from both buttons. Keep IDs unique when reusing tab panels, disclosures and dialogs.

## Fit the page to the product

Identify the shortest useful first action and a real object that changes when someone takes it. Carry that object through the small examples and the large demo. For a preview service, create a branch preview, show a route change, then open the same preview in the console. For a data tool, load a sample, filter a row and reveal the resulting query.

For a product without a CLI, replace the command rows with real samples, share links or input and result pairs. Give each row an appropriate action. For an app screen, reuse the aligned surfaces, compact controls and example-to-source switch where useful. Leave the promotional sections out of the workspace.

## Build on graph paper

- Draw continuous 1px rules every 32px on off-white paper. Centre whole columns. A 20-cell block is 639px wide, leaving one pixel for the rule. Mask the grid behind text, navigation items and panels with opaque paper. Leave it visible in the gaps.
- Use occasional cells of diagonal hatching, an elbow or a short line ending in a geometric mark. In open space, light up just the cell the pointer crosses and let it fade. Keep this layer behind the content and out of the tab order.
- Use a compact grotesk at medium weight for display and light or regular for body copy. Pair it with 13px mono commands and labels. Reserve uppercase for small section labels. Keep the structural rectangles square and flat. Use rounding and shadows inside them for objects a visitor could manipulate.
- Set headings in charcoal, body copy in grey and the main action in orange. Use cyan for the measured label above the headline and blue for the working demo. Use restrained green and red with signs for changes.

## Compose the experience

1. **Navigation and hero.** Put a compact mark at the left and mono jump links at the right, one row below the top. Collapse them to a menu below 1024px. Centre a cyan label with a dashed perimeter and corner ticks, then a short verb-led heading and a balanced explanation. Leave a full empty grid row on either side of the command block.
2. **First action.** Use two charcoal rows with dim labels, an orange prompt, white selectable commands, right-aligned copy controls and a dashed separator. Copy the actual command without the prompt. On the narrower orange action below, separate the verb from a group of small glyphs with a vertical rule. If it copies a setup prompt, reveal that intent on focus and hover, reserve the widest label and announce success only after the write completes. Offer selectable text on failure.
3. **Feature grid.** Join six unequal panels edge to edge. Use a wide creation strip, a narrow input and result, a tall browser, a change view, a branching action and a wide preview. Put the diff above its caption to vary the rhythm. Show a meaningful initial state and an immediate, local result for each action. Keep animations inside their cell and leave controls accessible. A cropped drawing can suggest more content without hiding a required operation.
4. **Try it.** Join two bevelled tabs directly to the frame. Keep the live tab blue and the setup tab charcoal. Match the whole frame to the current tab. Preserve the user's demo state when they inspect the example code. Give the live view one complete workflow and make the setup view explain that same result. Use a local fixture when a real operation would affect production.
5. **Close.** Overlap an oversized outlined, diagonally hatched phrase with three offset, square-edged illustrations. Label each with the operation it visualizes. Let a visitor expand a tile, change something, then return to the same place. Repeat the first action and finish with a compact dark footer.

## Check the result

- Compare the first screen at 1440, 1024 and 390px against the specimen's [desktop hero](assets/specimen.png), [feature grid](assets/features.png) and [mobile hero](assets/mobile.png). Check the 1280 and 720px layout changes on both sides. At 320px and with enlarged text, keep controls reachable and long commands selectable without scrolling the page sideways.
- Follow one example from first action to result. Check both copy outcomes, repeated actions, the mobile menu and the return from an expanded example. Check that top and bottom actions agree.
- Use Tab, arrow keys and Escape. Keep focus visible, panel selection clear and closed panels out of the tab order. With reduced motion, preserve the final state and remove the trail and staged movement.
- Replace every specimen command, placeholder link, setup prompt and product-specific illustration before shipping. Verify the final copy against the user's actual product.
