// A comet that runs a closed track, pulling a tapered ribbon of light, with
// checkpoints that pulse as it passes. Timing and geometry were read from the
// stitch.google.com/loop hero and are kept in ORBIT below.
//
//   import { mountOrbit, figureEight } from "./orbit.js";
//   const track = figureEight();                     // or ring(), stadium(), or any path d
//   const orbit = mountOrbit(stage, { track, checkpoints: [0, 0.5], labels: stage.querySelectorAll("[data-orbit-at]") });
//   orbit.setRate(0.5); orbit.pause(); orbit.play(); orbit.destroy();
//
// The comet eases through each half of the track with the same curve, so it
// slows to a third of its speed at the two far ends and swings through the
// crossing, like a weight on a string. Every
// layer shares one clock, so the ribbon, the glow, the checkpoint pulses, and
// the labels stay locked to the comet at any playback rate.
//
// With reduced motion the whole system is drawn but still, with the comet
// parked at `rest`. Without JS nothing is drawn, so put the track's own shape
// (for example the two rings) in the markup.

export const ORBIT = {
  period: 3100,                       // ms per lap
  easing: [0.48, 0.21, 0.52, 0.79],   // applied to each half of the lap
  steps: 26,                          // ribbon layers; the longest is 26% of the track
  glow: 28,                           // aurora glow length, % of the track
};

// Layer recipes. Each ribbon layer is a dash that ends at the comet; longer
// dashes are thinner and fainter, and their opacities are chosen so the stack
// composites to a smooth falloff.
const ARC = { headWidth: 2.5, tailWidth: 0.35, headOpacity: 0.96, power: 2.35 };
const BLOOM = { headWidth: 9, tailWidth: 2.2, headOpacity: 0.36, power: 2.1 };

const NS = "http://www.w3.org/2000/svg";
const round = (v, n = 2) => Number(v.toFixed(n));

// ---------------------------------------------------------------------------
// Geometry

// Two rings joined by an S-shaped crossing: the lemniscate that runs around the
// outside of "oo". Defaults reproduce the source track (viewBox 552 x 269).
// `angle` is where the track leaves each ring, in degrees above the centre
// line; `handle` is the crossing's control length as a fraction of r.
export function figureEight({ r = 133.3, cx1 = 133.8, cx2 = 418.2, cy = 134.5, angle = 32.1, handle = 0.405 } = {}) {
  const t = (angle * Math.PI) / 180;
  const sx = Math.sin(t), cx = Math.cos(t), h = handle * r;
  const p = (x, y) => `${round(x, 1)} ${round(y, 1)}`;
  const lTop = [cx1 + r * cx, cy - r * sx], lBot = [cx1 + r * cx, cy + r * sx];
  const rTop = [cx2 - r * cx, cy - r * sx], rBot = [cx2 - r * cx, cy + r * sx];
  const d = [
    `M ${p(cx1 - r, cy)}`,
    `A ${r} ${r} 0 0 1 ${p(...lTop)}`,
    `C ${p(lTop[0] + h * sx, lTop[1] + h * cx)} ${p(rBot[0] - h * sx, rBot[1] - h * cx)} ${p(...rBot)}`,
    `A ${r} ${r} 0 0 0 ${p(cx2 + r, cy)}`,
    `A ${r} ${r} 0 0 0 ${p(...rTop)}`,
    `C ${p(rTop[0] - h * sx, rTop[1] + h * cx)} ${p(lBot[0] + h * sx, lBot[1] - h * cx)} ${p(...lBot)}`,
    `A ${r} ${r} 0 0 1 ${p(cx1 - r, cy)} Z`,
  ].join(" ");
  const box = { x: cx1 - r - 0.5, y: cy - r - 0.5, width: cx2 - cx1 + 2 * r + 1, height: 2 * r + 1 };
  return {
    d, box,
    // The glow rides a smaller copy of the track inside the rings.
    glow: (scale = 0.87) => figureEight({ r: r * scale, cx1, cx2, cy, angle, handle }).d,
    // Points where the source places checkpoints: the two far ends and the
    // two inner edges of the rings, beside the crossing.
    points: { left: [cx1 - r, cy], innerLeft: [cx1 + r, cy], innerRight: [cx2 - r, cy], right: [cx2 + r, cy] },
    // Both crossings pass the inner points equally closely, so name the pass
    // that counts. These reproduce the source's pulses at 0.88s and 2.43s of
    // the 3.1s lap: just after the comet crosses into each ring.
    at: { left: 0, innerRight: position(880 / 3100), right: 0.5, innerLeft: position(2430 / 3100) },
  };
}

// A single circle, starting at its left edge and running clockwise.
export function ring({ r = 120, cx = 120.5, cy = 120.5 } = {}) {
  const d = `M ${cx - r} ${cy} A ${r} ${r} 0 1 1 ${cx + r} ${cy} A ${r} ${r} 0 1 1 ${cx - r} ${cy} Z`;
  return {
    d, box: { x: cx - r - 0.5, y: cy - r - 0.5, width: 2 * r + 1, height: 2 * r + 1 },
    glow: (scale = 0.87) => ring({ r: r * scale, cx, cy }).d,
    points: { left: [cx - r, cy], top: [cx, cy - r], right: [cx + r, cy], bottom: [cx, cy + r] },
  };
}

// A pill-shaped track around a button, card, or search field.
export function stadium({ width = 400, height = 120, inset = 0.5 } = {}) {
  const r = height / 2 - inset, x0 = inset + r, x1 = width - inset - r, cy = height / 2;
  const d = `M ${inset} ${cy} A ${r} ${r} 0 0 1 ${x0} ${inset} H ${x1} A ${r} ${r} 0 0 1 ${x1} ${height - inset} H ${x0} A ${r} ${r} 0 0 1 ${inset} ${cy} Z`;
  return {
    d, box: { x: 0, y: 0, width, height },
    glow: (scale = 0.8) => stadium({ width, height, inset: inset + (1 - scale) * r }).d,
    points: { left: [inset, cy], top: [width / 2, inset], right: [width - inset, cy], bottom: [width / 2, height - inset] },
  };
}

// ---------------------------------------------------------------------------
// Timing

// CSS cubic-bezier as a function of time progress x in 0..1.
export function cubicBezier(x1, y1, x2, y2) {
  const coord = (a, b, t) => 3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t;
  const solve = (target, a, b) => {
    let lo = 0, hi = 1;
    for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (coord(a, b, mid) < target) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  };
  const ease = x => (x <= 0 ? 0 : x >= 1 ? 1 : coord(y1, y2, solve(x, x1, x2)));
  // Inverse: the time at which the output reaches y. Needs y1, y2 in 0..1.
  ease.inverse = y => (y <= 0 ? 0 : y >= 1 ? 1 : coord(x1, x2, solve(y, y1, y2)));
  return ease;
}

// Fraction of the lap (0..1) at which the comet reaches track position p (0..1).
export function arrival(p, easing = ORBIT.easing) {
  const ease = cubicBezier(...easing);
  const f = ((p % 1) + 1) % 1, half = f < 0.5 ? 0 : 1;
  return (half + ease.inverse((f - half * 0.5) * 2)) / 2;
}

// Track position (0..1) of the comet at lap fraction t (0..1).
export function position(t, easing = ORBIT.easing) {
  const ease = cubicBezier(...easing);
  const f = ((t % 1) + 1) % 1, half = f < 0.5 ? 0 : 1;
  return (half + ease((f - half * 0.5) * 2)) / 2;
}

// Animation delay (ms, negative) that puts a pulse's 0% keyframe on the
// comet's arrival at track position p.
export function pulseDelay(p, period = ORBIT.period, easing = ORBIT.easing) {
  const at = arrival(p, easing) * period;
  return -((period - at) % period);
}

// Ribbon layers, tail first. Identical to the source's recipe.
export function taper({ lengths, steps, headWidth, tailWidth, headOpacity, power }) {
  const out = [];
  let shown = 0;
  const n = lengths.length;
  for (let i = n - 1; i >= 0; i--) {
    const d = n > 1 ? i / (n - 1) : 0;
    const target = headOpacity * (1 - d * 0.92) ** power;
    const opacity = (target - shown) / (1 - shown);
    shown = target;
    out.push({
      length: round(lengths[i]),
      width: round(headWidth + (tailWidth - headWidth) * d ** 0.85),
      opacity: round(Math.max(0.004, Math.min(1, opacity)), 4),
      step: steps?.[i] ?? i,
    });
  }
  return out;
}

export function ribbonLayers(steps = ORBIT.steps, lite = false) {
  const all = Array.from({ length: steps }, (_, i) => i);
  const arcSteps = lite ? all.filter(i => i % 2 === 0) : all;
  const bloomSteps = lite ? all.filter(i => i % 4 === 1) : all.filter(i => i % 2 === 1);
  return {
    arc: taper({ lengths: arcSteps.map(i => i + 1), steps: arcSteps, ...ARC }),
    bloom: taper({ lengths: bloomSteps.map(i => i + 1), steps: bloomSteps, ...BLOOM }),
  };
}

// ---------------------------------------------------------------------------
// Mounting

export function isWebKitSafari(ua = typeof navigator === "undefined" ? "" : navigator.userAgent) {
  if (!/AppleWebKit\//i.test(ua)) return false;
  return /\b(iPhone|iPad|iPod)\b/i.test(ua) || (/Safari\//i.test(ua) && !/(Chrome|Chromium|CriOS|FxiOS|Edg|OPR|Android)/i.test(ua));
}

const el = (name, attrs = {}, parent) => {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) if (v != null) node.setAttribute(k, String(v));
  parent?.append(node);
  return node;
};
const stops = (grad, list) => {
  for (const [offset, color, opacity = 1] of list) el("stop", { offset, style: `stop-color:${color};stop-opacity:${opacity}` }, grad);
};

let uid = 0;

/**
 * Draw and run an orbit inside `host` (a positioned element; layers fill it).
 *
 * options
 *   track        { d, box, glow?, points?, at? } from figureEight/ring/stadium, or { d, box } of your own
 *   checkpoints  track positions 0..1, [x, y] points (matched to the nearest
 *                point on the track), or names from track.points
 *   labels       elements with data-orbit-at="<position or point name>"; they get a spotlight pulse
 *   period, easing, steps   override ORBIT
 *   glow         false to skip the aurora glow
 *   rest         track position for the parked comet under reduced motion (default 0.3)
 *   lite         fewer layers and CSS blur instead of SVG filters (default: WebKit Safari)
 *   rate         initial playback rate
 */
export function mountOrbit(host, options = {}) {
  const {
    track = figureEight(), period = ORBIT.period, easing = ORBIT.easing, steps = ORBIT.steps,
    checkpoints = [], labels = [], glow = true, rest = 0.3, lite = isWebKitSafari(), rate = 1,
  } = options;
  const id = `lm-orbit-${++uid}`;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const { x, y, width, height } = track.box;
  const viewBox = `${x} ${y} ${width} ${height}`;
  const ease = `cubic-bezier(${easing.join(",")})`;
  const layers = ribbonLayers(steps, lite);
  host.classList.add("lm-orbit");
  host.style.setProperty("--lm-orbit-aspect", `${width} / ${height}`);

  // Aurora glow: a wide, heavily blurred gradient dash on a smaller copy of the
  // track. It sits beneath whatever the host contains (the rings, the letters).
  let glowSvg = null, glowPath = null;
  if (glow) {
    glowSvg = el("svg", { viewBox, fill: "none", "aria-hidden": "true", class: "lm-orbit-glow", overflow: "visible" });
    const g = el("linearGradient", { id: `${id}-aurora`, x1: x, y1: y, x2: x + width, y2: y + height, gradientUnits: "userSpaceOnUse" }, el("defs", {}, glowSvg));
    stops(g, [["0%", "var(--lm-aurora-1, #5ff2df)"], ["38%", "var(--lm-aurora-2, #04cffe)"], ["72%", "var(--lm-aurora-3, #6b5bff)"], ["100%", "var(--lm-aurora-4, #d2a8ff)"]]);
    glowPath = el("path", {
      d: track.glow ? track.glow() : track.d, pathLength: 100, stroke: `url(#${id}-aurora)`, "stroke-width": Math.min(width, height) * 0.29,
      "stroke-linecap": "round", "stroke-dasharray": `${ORBIT.glow} ${100 - ORBIT.glow}`, "stroke-dashoffset": ORBIT.glow, class: "lm-orbit-aurora",
    }, glowSvg);
    host.prepend(glowSvg);
  }

  // Ribbon, checkpoints, comet.
  const svg = el("svg", { viewBox, fill: "none", "aria-hidden": "true", class: "lm-orbit-system", overflow: "visible" });
  const defs = el("defs", {}, svg);
  const ribbon = el("linearGradient", { id: `${id}-ribbon`, x1: x, y1: y, x2: x + width, y2: y + height, gradientUnits: "userSpaceOnUse" }, defs);
  stops(ribbon, [["0%", "var(--lm-ribbon-1, #04cffe)"], ["48%", "var(--lm-ribbon-2, #4f44e1)"], ["100%", "var(--lm-ribbon-3, #b47cff)"]]);
  const halo = el("radialGradient", { id: `${id}-halo` }, defs);
  stops(halo, [["0%", "var(--lm-ribbon-1, #04cffe)", 0.56], ["28%", "#3e79f5", 0.34], ["58%", "var(--lm-ribbon-2, #4f44e1)", 0.14], ["82%", "#8b63f6", 0.04], ["100%", "#8b63f6", 0]]);
  const aura = el("radialGradient", { id: `${id}-aura` }, defs);
  stops(aura, [["0%", "var(--lm-ribbon-1, #04cffe)", 0.52], ["55%", "#6c63ff", 0.18], ["100%", "#c2c3fc", 0]]);
  if (!lite) {
    el("feGaussianBlur", { stdDeviation: 3.6 }, el("filter", { id: `${id}-bloom`, x: "-15%", y: "-25%", width: "130%", height: "150%" }, defs));
    el("feGaussianBlur", { stdDeviation: 0.55 }, el("filter", { id: `${id}-arc`, x: "-10%", y: "-15%", width: "120%", height: "130%" }, defs));
  }
  const dash = layer => ({
    d: track.d, pathLength: 100, stroke: `url(#${id}-ribbon)`, "stroke-width": layer.width, "stroke-opacity": layer.opacity,
    "stroke-linecap": "round", "stroke-dasharray": `${layer.length} ${round(100 - layer.length)}`, "stroke-dashoffset": layer.length,
  });
  const bloomG = el("g", { class: "lm-orbit-bloom", filter: lite ? null : `url(#${id}-bloom)` }, svg);
  const arcG = el("g", { class: "lm-orbit-arc", filter: lite ? null : `url(#${id}-arc)` }, svg);
  const ribbons = [
    ...layers.bloom.map(l => ({ l, node: el("path", dash(l), bloomG) })),
    ...layers.arc.map(l => ({ l, node: el("path", dash(l), arcG) })),
  ];

  // Resolve checkpoint and label positions to track fractions.
  const probe = el("path", { d: track.d }, svg);
  const total = probe.getTotalLength();
  const samples = Array.from({ length: 721 }, (_, i) => { const pt = probe.getPointAtLength((i / 720) * total); return [pt.x, pt.y]; });
  probe.remove();
  const fraction = at => {
    if (typeof at === "string" && track.at?.[at] != null) return track.at[at];
    if (typeof at === "string") at = track.points?.[at] ?? Number(at);
    if (typeof at === "number") return at;
    let best = 0, bestD = Infinity;
    samples.forEach(([sx, sy], i) => { const dd = (sx - at[0]) ** 2 + (sy - at[1]) ** 2; if (dd < bestD) { bestD = dd; best = i / 720; } });
    return best;
  };
  const pointAt = f => samples[Math.round(((f % 1) + 1) % 1 * 720)];
  const cpNodes = checkpoints.map((cp, i) => {
    const at = typeof cp === "object" && !Array.isArray(cp) ? cp : { at: cp };
    const f = fraction(at.at);
    const named = typeof at.at === "string" ? track.points?.[at.at] : null;
    const [cx, cy] = Array.isArray(at.at) ? at.at : named ?? pointAt(f);
    const size = at.size ?? (i % 3 === 0 ? 1 : 0.88);
    const g = el("g", { class: "lm-orbit-checkpoint" }, svg);
    return {
      f,
      aura: el("circle", { cx, cy, r: 24 * size, fill: `url(#${id}-aura)`, class: "lm-orbit-cp-aura" }, g),
      ring: el("circle", { cx, cy, r: 5 * size, stroke: at.color ?? (f < 0.5 ? "var(--lm-ribbon-1, #04cffe)" : "var(--lm-ribbon-2, #4f44e1)"), "stroke-width": 1.2, fill: "none", class: "lm-orbit-cp-ring" }, g),
      dot: el("circle", { cx, cy, r: 3.2, class: "lm-orbit-cp-dot" }, g),
    };
  });
  const offset = `path("${track.d}")`;
  const cometHalo = el("circle", { cx: 0, cy: 0, r: 11.5, fill: `url(#${id}-halo)`, class: "lm-orbit-comet-halo", style: `offset-path:${offset};offset-rotate:0deg` }, svg);
  const cometHead = el("circle", { cx: 0, cy: 0, r: 3.6, class: "lm-orbit-comet", style: `offset-path:${offset};offset-rotate:0deg` }, svg);
  host.append(svg);
  const labelNodes = [...labels].map(node => ({ node, f: fraction(node.dataset.orbitAt ?? 0) }));

  const anims = [];
  let io = null;
  function destroy() {
    io?.disconnect();
    for (const a of anims) a.cancel();
    svg.remove();
    glowSvg?.remove();
    host.classList.remove("lm-orbit");
  }

  // Still frame.
  const park = () => {
    for (const { l, node } of ribbons) node.style.strokeDashoffset = `${l.length - rest * 100}px`;
    if (glowPath) glowPath.style.strokeDashoffset = `${ORBIT.glow - rest * 100}px`;
    cometHalo.style.offsetDistance = cometHead.style.offsetDistance = `${rest * 100}%`;
  };
  if (still) { park(); return { pause() {}, play() {}, setRate() {}, destroy, animations: [] }; }

  // Running: one Web Animation per moving part, all sharing a start time.
  const loop = { duration: period, iterations: Infinity };
  const halfway = (prop, from, unit = "px") => [
    { [prop]: `${from}${unit}`, easing: ease },
    { [prop]: `${from - 50}${unit}`, offset: 0.5, easing: ease },
    { [prop]: `${from - 100}${unit}` },
  ];
  for (const { l, node } of ribbons) anims.push(node.animate(halfway("strokeDashoffset", l.length), loop));
  if (glowPath) anims.push(glowPath.animate(halfway("strokeDashoffset", ORBIT.glow), loop));
  for (const node of [cometHalo, cometHead]) {
    anims.push(node.animate([{ offsetDistance: "0%", easing: ease }, { offsetDistance: "50%", offset: 0.5, easing: ease }, { offsetDistance: "100%" }], loop));
  }
  // CSS applies a keyframe animation's timing function to each segment, so set
  // it per keyframe to match the source.
  const each = (frames, easing) => frames.map(k => ({ easing, ...k }));
  const pulse = (node, frames, f) => anims.push(node.animate(each(frames, "ease-out"), { ...loop, delay: pulseDelay(f, period, easing) }));
  for (const cp of cpNodes) {
    pulse(cp.aura, [{ opacity: 0.85, transform: "scale(.5)" }, { opacity: 0, transform: "scale(1.25)", offset: 0.24 }, { opacity: 0, transform: "scale(1.25)" }], cp.f);
    pulse(cp.ring, [{ opacity: 0.92, transform: "scale(.65)" }, { opacity: 0, transform: "scale(2.8)", offset: 0.26 }, { opacity: 0, transform: "scale(2.8)" }], cp.f);
    pulse(cp.dot, [{ opacity: 1, transform: "scale(1.65)" }, { opacity: 0.92, transform: "scale(1)", offset: 0.12 }, { opacity: 0.45, transform: "scale(.9)", offset: 0.3 }, { opacity: 0.45, transform: "scale(.9)", offset: 0.95 }, { opacity: 1, transform: "scale(1.65)" }], cp.f);
  }
  for (const { node, f } of labelNodes) {
    anims.push(node.animate(each([
      { opacity: 1, scale: 1.06 }, { opacity: 1, scale: 1.06, offset: 0.14 }, { opacity: 0.6, scale: 1, offset: 0.3 },
      { opacity: 0.6, scale: 1, offset: 0.92 }, { opacity: 1, scale: 1.06 },
    ], "ease-in-out"), { ...loop, delay: pulseDelay(f, period, easing) }));
  }
  const sync = () => { const t = document.timeline.currentTime; for (const a of anims) a.startTime = t; };
  sync();
  for (const a of anims) a.playbackRate = rate;

  // Stop when off screen; resume in step.
  let paused = false;
  io = new IntersectionObserver(([entry]) => {
    if (paused) return;
    for (const a of anims) entry.isIntersecting ? a.play() : a.pause();
  });
  io.observe(host);

  return {
    animations: anims,
    pause() { paused = true; for (const a of anims) a.pause(); },
    play() { paused = false; for (const a of anims) a.play(); },
    setRate(r) { for (const a of anims) a.updatePlaybackRate ? a.updatePlaybackRate(r) : (a.playbackRate = r); },
    destroy,
  };
}
