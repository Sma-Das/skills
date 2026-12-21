/**
 * Voyager Animated Halftone SVG Plates — Hover-State Engine
 *
 * Implements the interruptible rAF progress driver and mechanical hover
 * choreography measured from openai.com/index/voyager/:
 *   - "stack"   : 3-tier isometric wafer stack + stretching dotted leader lines + lime core glow
 *   - "matrix"  : 5x5 tile grid with randomized 24ms staggered cyan -> lime burst cascade
 *   - "slot"    : isometric T-block descending into socket as 3 dotted plumb lines collapse
 *   - "gripper" : symmetrical hatched pincers closing inward around a glowing mesh orb
 *   - "caliper" : hinged arm sweeping 24° -> 118° with live arcs, spokes & lime angle sector
 *   - "candles" : 27 candlesticks + Bezier curve riding a left-to-right staggered wave
 *   - "socket"  : isometric lime cube lowering into a <clipPath>-masked isometric well
 *   - "radar"   : 16-slice halftone radar beam sweeping 360° and lighting target blips
 */

const SVG_NS = "http://www.w3.org/2000/svg";

export function plateSmooth(t) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

/**
 * Compute staggered wave progress for item `index` across normalized hover `t` (0..1).
 * Matches Voyager's candlestick cascade: smoothstep((t - 0.02 * i) / 0.4).
 */
export function staggerWave(t, index, step = 0.02, windowSpan = 0.4) {
  return plateSmooth((t - step * index) / windowSpan);
}

/**
 * Interruptible reversible hover progress driver.
 * Scales enter/leave duration proportionally by remaining distance |target - current|
 * so rapid pointer enter/leave never snaps or jumps.
 */
export function createHoverClock({ enterMs = 850, leaveMs = 550, onUpdate }) {
  let value = 0;
  let target = 0;
  let startVal = 0;
  let startTime = 0;
  let duration = 0;
  let rafId = 0;

  function step(now) {
    rafId = 0;
    const raw = duration > 0 ? Math.max(0, Math.min(1, (now - startTime) / duration)) : 1;
    value = startVal + (target - startVal) * raw;
    onUpdate(value);
    if (raw < 1) rafId = requestAnimationFrame(step);
  }

  return {
    setActive(active) {
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
      const next = active ? 1 : 0;
      if (reduced) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
        value = target = next;
        onUpdate(value);
        return;
      }
      if (next === target) return;
      target = next;
      startVal = value;
      startTime = performance.now();
      duration = (active ? enterMs : leaveMs) * Math.abs(target - startVal);
      if (!rafId) rafId = requestAnimationFrame(step);
    },
    getValue() {
      return value;
    },
    dispose() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
    },
  };
}

function el(tag, attrs = {}, parent = null) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined && v !== null) node.setAttribute(k, String(v));
  }
  if (parent) parent.appendChild(node);
  return node;
}

function polar(r, deg) {
  const rad = (deg * Math.PI) / 180;
  return [+(r * Math.cos(rad)).toFixed(2), +(-r * Math.sin(rad)).toFixed(2)];
}

function arcPath(r, deg) {
  const [x, y] = polar(r, deg);
  return `M${r} 0A${r} ${r} 0 0 0 ${x} ${y}`;
}

function dotted(parent, d, gap = 1.75, weight = 1.15) {
  return el(
    "path",
    {
      d,
      "stroke-width": weight,
      "stroke-dasharray": `0.1 ${gap}`,
      "stroke-linecap": "round",
    },
    parent,
  );
}

let uidSeq = 0;

function createPlateShell(host) {
  const id = `vg-pl-${++uidSeq}`;
  const svg = el("svg", {
    width: "100%",
    height: "100%",
    viewBox: "-200 -100 400 200",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "1.15",
    "stroke-dasharray": ".1 1.65",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
  });
  const defs = el("defs", {}, svg);

  // Cyan & Lime 4x4 halftone dot patterns
  for (const name of ["cyan", "lime"]) {
    const pat = el(
      "pattern",
      { id: `${id}-${name}`, patternUnits: "userSpaceOnUse", width: 4, height: 4, stroke: "none" },
      defs,
    );
    el("rect", { width: 4, height: 4, fill: `var(--vg-${name})`, "fill-opacity": ".42" }, pat);
    el("circle", { cx: 1, cy: 1, r: ".97", fill: `var(--vg-${name})` }, pat);
    el("circle", { cx: 3, cy: 3, r: ".72", fill: "currentColor", "fill-opacity": ".42" }, pat);
  }

  // Fine lime pattern
  const fineLime = el(
    "pattern",
    {
      id: `${id}-fine-lime`,
      patternUnits: "userSpaceOnUse",
      patternTransform: "scale(.78)",
      width: 3.4,
      height: 3.4,
      stroke: "none",
    },
    defs,
  );
  el("rect", { width: 3.4, height: 3.4, fill: "var(--vg-lime)", "fill-opacity": ".36" }, fineLime);
  el("circle", { cx: ".85", cy: ".85", r: ".72", fill: "var(--vg-lime)" }, fineLime);
  el("circle", { cx: "2.55", cy: "2.55", r: ".55", fill: "currentColor", "fill-opacity": ".4" }, fineLime);

  // Diagonal diamond mesh pattern
  const mesh = el(
    "pattern",
    { id: `${id}-mesh`, patternUnits: "userSpaceOnUse", width: 6, height: 10, "stroke-dasharray": "none" },
    defs,
  );
  el("path", { d: "M0 5 3 0 6 5 3 10Z", stroke: "var(--vg-graphics)", "stroke-opacity": ".48", "stroke-width": ".62" }, mesh);

  // Radial acid-lime core glow
  const glow = el("radialGradient", { id: `${id}-glow` }, defs);
  el("stop", { "stop-color": "var(--vg-lime)", "stop-opacity": ".92" }, glow);
  el("stop", { offset: "1", "stop-color": "var(--vg-lime)", "stop-opacity": "0" }, glow);

  host.replaceChildren(svg);
  return {
    id,
    svg,
    defs,
    cyan: `url(#${id}-cyan)`,
    lime: `url(#${id}-lime)`,
    fineLime: `url(#${id}-fine-lime)`,
    mesh: `url(#${id}-mesh)`,
    glow: `url(#${id}-glow)`,
  };
}

/* -------------------------------------------------------------------------
 * 1. Stack — 3-tier isometric wafer stack + stretching dotted leader lines
 * ------------------------------------------------------------------------- */
function buildStack(host) {
  const { svg, cyan, lime, mesh, glow } = createPlateShell(host);
  const root = el("g", { transform: "scale(.88)" }, svg);

  // Vertical dotted corner projection lines that stretch outward from the center tier
  const upperLeaders = el("g", { class: "vg-pl-anim vg-pl-leaders-up" }, root);
  dotted(upperLeaders, "M-49-20V-76M49-20V-76", 2.3, 0.95);

  const lowerLeaders = el("g", { class: "vg-pl-anim vg-pl-leaders-down" }, root);
  dotted(lowerLeaders, "M-66-10V52M66-10V52", 2.3, 0.95);

  // Bottom substrate wafer (moves down +13px on hover)
  const bottom = el("g", { class: "vg-pl-anim vg-pl-stack-down" }, root);
  const bG = el("g", { transform: "translate(0 50)" }, bottom);
  // Edge pins
  const pinD = Array.from({ length: 27 }, (_, i) => {
    const x = (i - 13) * 5.2;
    const y = 34 - (34 * Math.abs(x)) / 78;
    return `M${x.toFixed(1)} ${y.toFixed(1)}v8`;
  }).join("");
  el("path", { d: pinD, "stroke-width": ".95" }, bG);
  el("path", { d: "M-78 0 0 34 78 0 78 5 0 39 -78 5Z", fill: cyan }, bG);
  el("path", { d: "M0-34 78 0 0 34 -78 0Z", fill: "var(--vg-paper)", stroke: "none" }, bG);
  el("path", { d: "M0-34 78 0 0 34 -78 0Z", fill: cyan }, bG);
  el("path", { d: "M0-17 39 0 0 17 -39 0Z", fill: "var(--vg-paper)", stroke: "none" }, bG);
  el("path", { d: "M0-17 39 0 0 17 -39 0Z", fill: mesh, stroke: "var(--vg-lime)", "stroke-width": "1.6", "stroke-dasharray": ".1 3" }, bG);

  // Middle active optical/routing die (anchored, glows brighter on hover)
  const mid = el("g", { transform: "translate(0 -12)" }, root);
  el("path", { d: "M-62 0 0 27 62 0 62 3 0 30 -62 3Z", fill: cyan }, mid);
  el("path", { d: "M0-27 62 0 0 27 -62 0Z", fill: "var(--vg-paper)", stroke: "none" }, mid);
  el("path", { d: "M0-27 62 0 0 27 -62 0Z", fill: cyan, "fill-opacity": ".34" }, mid);
  const aura = el("ellipse", { rx: 38, ry: 18, fill: glow, stroke: "none", class: "vg-pl-anim vg-pl-aura" }, mid);
  // Radial trace lines
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    dotted(mid, `M${(Math.cos(a) * 14).toFixed(1)} ${(Math.sin(a) * 6).toFixed(1)}L${(Math.cos(a) * 44).toFixed(1)} ${(Math.sin(a) * 19).toFixed(1)}`, 1.4, 0.85);
  }
  el("path", { d: "M0-9 21 0 0 9 -21 0Z", fill: "var(--vg-paper)", stroke: "none" }, mid);
  el("path", { d: "M0-9 21 0 0 9 -21 0Z", fill: lime }, mid);

  // Top cap layer (rises -13px on hover)
  const top = el("g", { class: "vg-pl-anim vg-pl-stack-up" }, root);
  const tG = el("g", { transform: "translate(0 -70)" }, top);
  el("path", { d: "M-46 0 0 20 46 0 46 4 0 24 -46 4Z", fill: lime }, tG);
  el("path", { d: "M0-20 46 0 0 20 -46 0Z", fill: "var(--vg-paper)", stroke: "none" }, tG);
  el("path", { d: "M0-20 46 0 0 20 -46 0Z", fill: cyan }, tG);
  el("path", { d: "M0-20 46 0 0 20 -46 0Z", fill: mesh, stroke: "none" }, tG);
  for (let s = 0; s < 4; s++) {
    el("path", { d: "M0-20 46 0 0 20 -46 0Z", transform: `scale(${(0.58 + s * 0.1).toFixed(2)})`, "stroke-width": ".75", opacity: ".7" }, tG);
  }
  el("path", { d: "M0-8 19 0 0 8 -19 0Z", fill: lime }, tG);

  return {
    setActive(active) {
      aura.style.opacity = active ? "1" : "0.62";
    },
    dispose() {},
  };
}

/* -------------------------------------------------------------------------
 * 2. Matrix — 5x5 kernel grid with randomized 24ms staggered burst cascade
 * ------------------------------------------------------------------------- */
function buildMatrix(host) {
  const { id, svg, defs, cyan, lime } = createPlateShell(host);
  const root = el("g", { transform: "scale(.9)" }, svg);

  for (const name of ["cyan", "lime"]) {
    const grad = el("radialGradient", { id: `${id}-m-${name}` }, defs);
    el("stop", { "stop-color": "var(--vg-paper)", "stop-opacity": ".75" }, grad);
    el("stop", { offset: "1", "stop-color": `var(--vg-${name})`, "stop-opacity": ".45" }, grad);
  }

  // Outer package frame + 24 edge pins
  const frame = el("g", { "stroke-width": "1.4", "stroke-dasharray": ".1 1.85" }, root);
  el("rect", { x: -75, y: -75, width: 150, height: 150, rx: 2 }, frame);
  const pinStr = Array.from({ length: 6 }, (_, i) => `M${21 * i - 52.5} -75v-14`).join("");
  for (let r = 0; r < 4; r++) {
    el("path", { transform: `rotate(${r * 90})`, d: pinStr }, frame);
  }

  // 25 tiles; diagonal wave stays lit, remaining 20 shuffle-burst cyan -> lime
  const burstTiles = [];
  const tilesGroup = el("g", { stroke: "none" }, root);
  for (let i = 0; i < 25; i++) {
    const col = (i % 5) - 2;
    const row = Math.floor(i / 5) - 2;
    const alwaysLime = col === 2 - Math.abs(row);
    const cell = el("g", { transform: `translate(${col * 28} ${row * 28})` }, tilesGroup);

    const cRect = !alwaysLime
      ? el("g", { class: "vg-pl-tile" }, cell)
      : null;
    if (cRect) {
      el("rect", { x: -11.5, y: -11.5, width: 23, height: 23, fill: cyan }, cRect);
      el("rect", { x: -11.5, y: -11.5, width: 23, height: 23, fill: `url(#${id}-m-cyan)` }, cRect);
    }

    const lRect = el("g", { class: "vg-pl-tile", opacity: alwaysLime ? "1" : "0" }, cell);
    el("rect", { x: -11.5, y: -11.5, width: 23, height: 23, fill: lime }, lRect);
    el("rect", { x: -11.5, y: -11.5, width: 23, height: 23, fill: `url(#${id}-m-lime)` }, lRect);

    if (!alwaysLime) burstTiles.push({ cRect, lRect });
  }

  return {
    setActive(active) {
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
      const pool = burstTiles.slice();
      for (let order = 0; pool.length > 0; order++) {
        const pick = Math.floor(Math.random() * pool.length);
        const [tile] = pool.splice(pick, 1);
        const delay = reduced ? "0ms" : `${order * 24}ms`;
        tile.cRect.style.transitionDelay = delay;
        tile.lRect.style.transitionDelay = delay;
        tile.cRect.style.opacity = active ? "0" : "1";
        tile.lRect.style.opacity = active ? "1" : "0";
      }
    },
    dispose() {},
  };
}

/* -------------------------------------------------------------------------
 * 3. Slot — Isometric T-block descending into socket + live plumb lines
 * ------------------------------------------------------------------------- */
function buildSlot(host) {
  const { svg, cyan, fineLime } = createPlateShell(host);
  const root = el("g", { transform: "scale(.82) translate(-24 -4)", "stroke-dasharray": "none" }, svg);

  function isoCube(parent, x, y, h, fill, isLime = false) {
    const g = el("g", { transform: `translate(${x} ${y})` }, parent);
    const front = `M0 0h38v${h}H0Z`;
    const top = "M0 0l14-13h38l-14 13Z";
    const side = `M38 0l14-13v${h}l-14 13Z`;
    el("path", { d: front + top + side, fill: "var(--vg-paper)", stroke: "none" }, g);
    el("path", { d: front, fill, stroke: "none" }, g);
    el("path", { d: top, fill, "fill-opacity": isLime ? ".75" : ".32", stroke: "none" }, g);
    el("path", { d: side, fill, "fill-opacity": ".22", stroke: "none" }, g);
    // Fine grid lines on top face
    const gridD = "M10 0l14-13M20 0l14-13M30 0l14-13M4.5-4.3h38M9.5-8.6h38";
    el("path", { d: gridD, stroke: isLime ? "var(--vg-lime)" : "var(--vg-graphics)", "stroke-width": ".45", opacity: ".7" }, g);
    dotted(g, front + top + side, 1.75, 1.15);
    return g;
  }

  // Base architecture cubes flanking a central T-shaped recess
  isoCube(root, -114, 34, 46, cyan);
  isoCube(root, -76, 34, 46, cyan);
  isoCube(root, -76, -2, 36, cyan);
  isoCube(root, -38, 34, 46, cyan);
  isoCube(root, 0, 68, 12, cyan);
  isoCube(root, 38, 34, 46, cyan);
  isoCube(root, 76, 34, 46, cyan);
  isoCube(root, 76, -2, 36, cyan);
  isoCube(root, 114, 34, 46, cyan);

  // Moving lime T-block (starts 62px above socket)
  const mover = el("g", {}, root);
  isoCube(mover, 0, 34, 34, fineLime, true);
  isoCube(mover, -38, -2, 36, fineLime, true);
  isoCube(mover, 0, -2, 36, fineLime, true);
  isoCube(mover, 38, -2, 36, fineLime, true);

  // 3 vertical dotted plumb lines connecting the hovering T-block to its landing sockets
  const plumbCoords = [
    [-19, 34],
    [19, 68],
    [57, 34],
  ];
  const plumbs = plumbCoords.map(([px, py]) => {
    const line = dotted(root, `M${px} ${py}v-62`, 3.2, 1.35);
    el("circle", { cx: px, cy: py, r: 1.7, fill: "currentColor", stroke: "none" }, root);
    return { px, py, line };
  });

  function render(t) {
    const gap = 62 * (1 - plateSmooth(t));
    mover.setAttribute("transform", `translate(0 ${(-gap).toFixed(2)})`);
    for (const p of plumbs) {
      p.line.setAttribute("d", gap > 0.5 ? `M${p.px} ${p.py}v${(-gap).toFixed(2)}` : "");
    }
  }
  render(0);

  const clock = createHoverClock({ enterMs: 750, leaveMs: 550, onUpdate: render });
  return { setActive: (a) => clock.setActive(a), dispose: () => clock.dispose() };
}

/* -------------------------------------------------------------------------
 * 4. Gripper — Symmetrical hatched pincers closing on a glowing mesh orb
 * ------------------------------------------------------------------------- */
function buildGripper(host) {
  const { id, svg, defs, cyan, lime, mesh, glow } = createPlateShell(host);
  const hatch = el("pattern", { id: `${id}-h`, width: 5, height: 7, patternUnits: "userSpaceOnUse" }, defs);
  el("path", { d: "M0 0 5 7", "stroke-width": ".85", "stroke-dasharray": ".1 1.2" }, hatch);

  // Axis & target orb with radial lime glow + diamond mesh
  dotted(svg, "M-126-40H126", 3.4, 1);
  el("circle", { cy: -40, r: 28, fill: "var(--vg-paper)", stroke: "none" }, svg);
  el("circle", { cy: -40, r: 28, fill: mesh }, svg);
  const orbGlow = el("circle", { cy: -40, r: 24, fill: glow, stroke: "none", class: "vg-pl-anim" }, svg);
  el("path", { d: "M-10-40H10M0-50V-30", "stroke-width": ".85" }, svg);

  // Base actuator carriage
  const base = el("g", { fill: cyan, "fill-opacity": ".56" }, svg);
  el("path", { d: "M-44 58H44V78H-44Z" }, base);
  el("path", { d: "M-58 47H58V58H-58Z" }, base);
  el("path", { d: "M-90 20H90V47H-90Z" }, base);
  el("path", { d: "M-44 58H44V78H-44Z", fill: glow, stroke: "none" }, svg);
  el("path", { d: "M-82 28H82V39H-82Z", fill: "var(--vg-paper)" }, svg);
  const ticks = Array.from({ length: 22 }, (_, i) => `M${((i + 1) * 7 - 82).toFixed(1)} 28v11`).join("");
  el("path", { d: ticks }, svg);

  // Mirrored left & right jaws that slide inward ±22px on hover
  for (const side of [-1, 1]) {
    const mirror = el("g", { transform: `scale(${side} 1)` }, svg);
    el("path", { d: "M98 47H120V-74H30L35-77M30-74L35-71", "stroke-width": ".95" }, mirror);
    dotted(mirror, "M30-78V-40", 3.4, 1.05);
    el("rect", { x: 117.5, y: -42.5, width: 5, height: 5, fill: lime }, mirror);

    const jaw = el("g", { class: "vg-pl-anim vg-pl-jaw" }, mirror);
    el("path", { d: "M54 5H80V42H54Z", fill: "var(--vg-paper)", stroke: "none" }, jaw);
    el("path", { d: "M54 5H80V42H54Z", fill: cyan, "fill-opacity": ".65" }, jaw);
    const armD = "M58-59H74L96-12 78 6 54 12V2L69-14 65-22H58Z";
    el("path", { d: armD, fill: "var(--vg-paper)", stroke: "none" }, jaw);
    el("path", { d: armD, fill: `url(#${id}-h)` }, jaw);
    el("path", { d: "M51-59H58V-22H51Z", fill: lime }, jaw);
    for (const [jx, jy] of [
      [80, -13],
      [66, 30],
    ]) {
      const joint = el("g", { transform: `translate(${jx} ${jy})` }, jaw);
      el("circle", { r: 9, fill: "var(--vg-paper)" }, joint);
      el("circle", { r: 4.5, fill: "var(--vg-paper)" }, joint);
      el("path", { d: "M-3-3 3 3" }, joint);
    }
  }

  return {
    setActive(active) {
      orbGlow.style.transform = active ? "scale(1.18)" : "scale(1)";
    },
    dispose() {},
  };
}

/* -------------------------------------------------------------------------
 * 5. Caliper — Sweeping protractor arm 24° -> 118° + live arcs & lime sector
 * ------------------------------------------------------------------------- */
function buildCaliper(host) {
  const { svg, cyan, fineLime } = createPlateShell(host);
  const root = el("g", { transform: "translate(-34 72)" }, svg);

  // Outer fixed dial arc + 25 graduated ticks
  dotted(root, "M150 0A150 150 0 0 0 -75 -129.9", 1.55, 0.95);
  for (let i = 0; i < 25; i++) {
    const tickG = el("g", { transform: `rotate(${-i * 5})` }, root);
    dotted(tickG, i % 3 === 0 ? "M152 0h7" : "M152 0h3", i % 3 === 0 ? 1.85 : 1.55, i % 3 === 0 ? 1.4 : 0.95);
  }

  // Live sweeping geometric elements
  const outerArc = el("path", {}, root);
  const innerArc = el("path", { "stroke-width": "1.02", "stroke-dasharray": ".1 1.9", opacity: ".78" }, root);
  const spokes = el("path", { "stroke-width": "1.06", "stroke-dasharray": ".1 1.95" }, root);
  const sector = el("path", { fill: fineLime }, root);

  // Stationary lower jaw
  const baseD = "M-2-5H144L136 4Q132 7 120 7H-4Z";
  el("path", { d: baseD, fill: "var(--vg-paper)", stroke: "none" }, root);
  el("path", { d: baseD, fill: cyan, "fill-opacity": ".85", "stroke-width": "1.35", "stroke-dasharray": ".1 1.85" }, root);
  el("rect", { x: 20, y: -1.8, width: 11, height: 3.5, rx: 1.7, fill: "var(--vg-paper)" }, root);
  el("rect", { x: 38, y: -1.8, width: 11, height: 3.5, rx: 1.7, fill: "var(--vg-paper)" }, root);

  // Rotating upper arm
  const arm = el("g", {}, root);
  const armD = "M0-4H138Q144-4 144 0T138 4H0Z";
  el("path", { d: armD, fill: "var(--vg-paper)", stroke: "none" }, arm);
  el("path", { d: armD, fill: cyan, "stroke-width": "1.35", "stroke-dasharray": ".1 1.85" }, arm);
  dotted(arm, "M12 0H134", 1.55, 0.95);

  // Pivot hub
  el("circle", { r: 11, fill: "var(--vg-paper)", "stroke-width": "1.4", "stroke-dasharray": ".1 1.85" }, root);
  el("circle", { r: 7.5, fill: fineLime }, root);
  el("circle", { r: 2.4, fill: "var(--vg-paper)" }, root);

  function render(t) {
    const angle = 24 + 94 * plateSmooth(t);
    outerArc.setAttribute("d", arcPath(142, angle));
    innerArc.setAttribute("d", arcPath(94, angle));
    sector.setAttribute("d", `${arcPath(46, angle)}L0 0Z`);
    const spokeD = [1, 2, 3, 4]
      .map((i) => {
        const a = (angle * i) / 5;
        const [x1, y1] = polar(46, a);
        const [x2, y2] = polar(142, a);
        return `M${x1} ${y1}L${x2} ${y2}`;
      })
      .join("");
    spokes.setAttribute("d", spokeD);
    arm.setAttribute("transform", `rotate(${(-angle).toFixed(2)})`);
  }
  render(0);

  const clock = createHoverClock({ enterMs: 850, leaveMs: 550, onUpdate: render });
  return { setActive: (a) => clock.setActive(a), dispose: () => clock.dispose() };
}

/* -------------------------------------------------------------------------
 * 6. Candles — 27 candlesticks + trend curve with left-to-right wave lift
 * ------------------------------------------------------------------------- */
function buildCandles(host) {
  const { svg, cyan, lime } = createPlateShell(host);
  // 5 horizontal reference rules
  const rulesD = Array.from({ length: 5 }, (_, i) => `M-142 ${32 * i - 64}H142`).join("");
  dotted(svg, rulesD, 4, 1.3);

  const trend = el("path", { opacity: ".62" }, svg);
  const count = 27;
  const bars = Array.from({ length: count }, (_, i) => {
    const g = el("g", {}, svg);
    const wick = el("path", {}, g);
    const body = el("rect", { x: -2.6, width: 5.2, fill: i % 3 ? cyan : lime }, g);
    return { i, g, wick, body };
  });

  function render(t) {
    const g0 = 7 * staggerWave(t, 0);
    const g1 = 7 * staggerWave(t, 13);
    const g2 = 7 * staggerWave(t, 26);
    trend.setAttribute(
      "d",
      `M-142 ${(60 - g0).toFixed(1)} Q-72 ${(-52 - g1).toFixed(1)} 0 ${(-g1).toFixed(1)} T142 ${(-62 - g2).toFixed(1)}`,
    );
    for (const b of bars) {
      const e = staggerWave(t, b.i);
      const bump = 4 * e * (1 - e);
      const lift = (10 + 8 * Math.sin(0.6 * b.i)) * e + 12 * bump;
      const y = 36 - 2.9 * b.i + 18 * Math.cos(0.45 * b.i) - 11 * Math.sin(1.7 * b.i) - lift;
      const h = 6 + ((13 * b.i) % 22) + 6 * bump;
      b.g.setAttribute("transform", `translate(${(b.i - 13) * 10} ${y.toFixed(1)})`);
      b.wick.setAttribute("d", `M0 -11V0 M0 ${h.toFixed(1)}v9`);
      b.body.setAttribute("height", h.toFixed(1));
    }
  }
  render(0);

  const clock = createHoverClock({ enterMs: 850, leaveMs: 550, onUpdate: render });
  return { setActive: (a) => clock.setActive(a), dispose: () => clock.dispose() };
}

/* -------------------------------------------------------------------------
 * 7. Socket — Lime cube lowering into a <clipPath>-masked isometric well
 * ------------------------------------------------------------------------- */
function buildSocket(host) {
  const { id, svg, cyan, lime } = createPlateShell(host);
  const root = el("g", { transform: "scale(.9)" }, svg);

  // Perspective construction rays
  dotted(root, "M-146-30L146 66M-134 80L134-24", 4, 1.5);

  // Outer isometric housing
  el("path", { d: "M0-44 70-13V56L0 87 -70 56V-13Z", fill: "var(--vg-paper)" }, root);
  const hatchD = Array.from({ length: 10 }, (_, i) => `M${(i + 1) * 6.4} 0v68M0 ${(i + 1) * 6.4}h68`).join("");
  for (const s of [-1, 1]) {
    const face = el("g", { transform: `scale(${s} 1)` }, root);
    el("path", { d: "M0 18L70-13V56L0 87Z", fill: cyan, "fill-opacity": ".58" }, face);
    el("path", { transform: "matrix(1 -.444 0 1 0 18)", d: hatchD, opacity: ".34", "stroke-width": ".75" }, face);
  }
  const diamond = "M0 16L-36 0 0-16 36 0Z";
  el("path", { transform: "translate(0 -13) scale(1.94)", d: diamond, fill: cyan, "fill-opacity": ".42", "stroke-width": ".6", "stroke-dasharray": ".05 .8" }, root);

  // Inner well + clipPath that cleanly masks the descending cube at the well rim
  const well = el("g", { transform: "translate(0 -2)" }, root);
  el("path", { d: diamond, fill: cyan }, well);
  el("path", { d: "M-36 0L0-16 36 0 0 8Z", fill: "currentColor", "fill-opacity": ".22", stroke: "none" }, well);
  el("path", { d: "M-18 8L0 0 18 8 0 16Z", fill: lime, stroke: "none" }, well);

  const clip = el("clipPath", { id: `${id}-well` }, well);
  el("path", { d: "M-38-96H38V0H36L0 16 -36 0H-38Z" }, clip);

  const clipped = el("g", { "clip-path": `url(#${id}-well)` }, well);
  const cube = el("g", { class: "vg-pl-anim vg-pl-socket-cube" }, clipped);
  dotted(cube, "M-36 36v38M0 52v38M36 36v38", 2.5, 1.15);
  el("path", { d: "M0-16 36 0V36L0 52 -36 36V0Z", fill: "var(--vg-paper)" }, cube);
  el("path", { d: "M-36 0L0 16 36 0V36L0 52 -36 36Z", fill: lime }, cube);
  el("path", { d: "M36 0L0 16V52L36 36Z", fill: "var(--vg-lime)", "fill-opacity": ".55" }, cube);
  el("path", { d: diamond, fill: lime, "fill-opacity": ".55" }, cube);

  return { setActive() {}, dispose() {} };
}

/* -------------------------------------------------------------------------
 * 8. Radar — 16-wedge lime halftone beam sweeping 360° & lighting targets
 * ------------------------------------------------------------------------- */
function buildRadar(host) {
  const { id, svg, defs, fineLime } = createPlateShell(host);
  const root = el("g", { transform: "scale(.9) rotate(-8)", "stroke-dasharray": "none" }, svg);

  const wash = el("linearGradient", { id: `${id}-rw`, x2: 0, y2: 1 }, defs);
  el("stop", { "stop-color": "var(--vg-lime)", "stop-opacity": ".04" }, wash);
  el("stop", { offset: "1", "stop-color": "var(--vg-lime)", "stop-opacity": ".36" }, wash);

  const pt = (deg, s = 1) => {
    const r = (deg * Math.PI) / 180;
    return `${(132 * s * Math.cos(r)).toFixed(2)} ${(68 * s * Math.sin(r)).toFixed(2)}`;
  };
  const wedge = (a, b) => `M0 0L${pt(a)}A132 68 0 0 1 ${pt(b)}Z`;

  // Polar ellipses
  for (let i = 1; i <= 4; i++) {
    el("ellipse", { rx: (132 * i) / 4, ry: (68 * i) / 4, stroke: "var(--vg-graphics)", "stroke-width": ".8", opacity: ".45" }, root);
  }
  el("ellipse", { rx: 132, ry: 68, "stroke-dasharray": ".08 2.65", "stroke-width": "1.5" }, root);

  const beamWash = el("path", { stroke: "none", fill: `url(#${id}-rw)` }, root);
  const wedges = Array.from({ length: 16 }, (_, i) =>
    el("path", { stroke: "none", fill: fineLime, opacity: (((i + 1) / 16) ** 0.72).toFixed(3) }, root),
  );
  const armLine = dotted(root, "M0 0L132 0", 2.4, 1.7);
  const targets = [
    [18, 0.74],
    [110, 0.49],
    [164, 0.8],
    [235, 0.68],
  ].map(([deg, s]) => ({
    deg,
    dot: el("circle", { r: 3.6, fill: "currentColor", stroke: "none", transform: `translate(${pt(deg, s)})` }, root),
  }));
  el("circle", { r: 3.2, fill: "currentColor", stroke: "none" }, root);

  function render(t) {
    const deg = -24 + 360 * plateSmooth(t);
    beamWash.setAttribute("d", wedge(deg - 65, deg));
    wedges.forEach((w, i) => w.setAttribute("d", wedge(deg - 65 + (65 * i) / 16, deg - 65 + (65 * (i + 1)) / 16)));
    armLine.setAttribute("d", `M0 0L${pt(deg)}`);
    for (const trg of targets) {
      const dist = ((deg - trg.deg + 360) % 360);
      const vis = dist < 70 ? 1 - dist / 70 : 0.25;
      trg.dot.setAttribute("opacity", vis.toFixed(2));
    }
  }
  render(0);

  const clock = createHoverClock({ enterMs: 1400, leaveMs: 550, onUpdate: render });
  return { setActive: (a) => clock.setActive(a), dispose: () => clock.dispose() };
}

const BUILDERS = {
  stack: buildStack,
  matrix: buildMatrix,
  slot: buildSlot,
  gripper: buildGripper,
  caliper: buildCaliper,
  candles: buildCandles,
  socket: buildSocket,
  radar: buildRadar,
};

/**
 * Mount interactive halftone SVG plates on every `[data-vg-plate]` inside `root`
 * and wire hover + keyboard focus-visible activation on their parent `.vg-card`.
 */
export function mountInteractivePlates(root) {
  const cards = [...root.querySelectorAll(".vg-card")];
  const ac = new AbortController();
  const sig = { signal: ac.signal };
  const instances = [];

  for (const card of cards) {
    const host = card.querySelector("[data-vg-plate]");
    const kind = host?.dataset.vgPlate;
    const builder = kind && BUILDERS[kind];
    const plate = builder ? builder(host) : null;
    if (plate) instances.push(plate);

    const activate = (on) => {
      card.dataset.plateActive = String(on);
      plate?.setActive(on);
    };

    card.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "touch") activate(true);
    }, sig);
    card.addEventListener("pointerleave", () => activate(false), sig);
    card.addEventListener("focusin", (e) => {
      if (e.target.matches(":focus-visible")) activate(true);
    }, sig);
    card.addEventListener("focusout", (e) => {
      if (!card.contains(e.relatedTarget)) activate(false);
    }, sig);
  }

  return {
    dispose() {
      ac.abort();
      for (const p of instances) p.dispose();
    },
  };
}
