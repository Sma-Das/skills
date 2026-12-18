// Deterministic 36 s promo engine. renderAt(t) draws one frame; every value is a pure function of t.
// Style: flat dark field, one orange, live monospace glyph fields, chamfered HUD frames, type-on with orange caret.
(() => {
'use strict';

const W = 1920, H = 1080, FPS = 30, DUR = 36;
const COL = {
  bg: '#011010', orange: '#FF5500', text: '#F5F8F7', line: '#E3EAE8',
  g3: '#80F4D8', g2: '#B2DED2', g1: '#659F92', g0: '#345B54',
  b1: '#173886', b0: '#102958', faint: '#0D1E38', flash: '#FF3A12', clump: '#FF7A33', clumpDim: '#A8441A',
};
const FONT = 'Geist';

// ---------- math ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const sstep = (a, b, x) => { const p = clamp((x - a) / (b - a)); return p * p * (3 - 2 * p); };
function outBack(x) {
  return 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2;
}
function hash(a, b = 0, c = 0) {
  let h = Math.imul(a | 0, 0x27d4eb2d) ^ Math.imul(b | 0, 0x165667b1) ^ Math.imul(c | 0, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function vnoise(x, y, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, y, s) => 0.6 * vnoise(x, y, s) + 0.3 * vnoise(x * 2.1, y * 2.1, s + 7) + 0.1 * vnoise(x * 4.3, y * 4.3, s + 13);
function mix(a, b, p) {
  if (typeof a === 'number') return a + (b - a) * p;
  if (Array.isArray(a)) return a.map((x, i) => mix(x, b[i], p));
  const o = {}; for (const k in a) o[k] = mix(a[k], b[k], p); return o;
}
// A polyline through measured samples preserves the speed of the approach and settle.
function linear(keys) {
  return t => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1] = keys[i];
      if (t <= t1) {
        const [t0, v0] = keys[i - 1];
        return mix(v0, v1, (t - t0) / (t1 - t0));
      }
    }
    return keys[keys.length - 1][1];
  };
}

// ---------- canvas + glyph atlas ----------
// Five-bit rows give the glyphs square terminals even in the focus close-up.
let ctx, atlas;
const letters = {
  '#': [10, 31, 10, 31, 10], N: [17, 25, 21, 19, 17], R: [30, 17, 30, 18, 17],
  O: [14, 17, 17, 17, 14], '@': [14, 17, 21, 23, 12], '/': [1, 2, 4, 8, 16],
  '\\': [16, 8, 4, 2, 1], '+': [0, 4, 14, 4, 0], '*': [4, 21, 14, 21, 4],
  '|': [4, 4, 4, 4, 4], '-': [0, 0, 14, 0, 0], '.': [0, 0, 0, 0, 4],
};
const GLYPHS = Object.keys(letters).join('');
const AS = 9;
function buildAtlas() {
  atlas = {};
  for (const key of ['g3', 'g2', 'g1', 'g0', 'b1', 'b0', 'faint', 'orange', 'clump', 'clumpDim']) {
    const c = document.createElement('canvas'); c.width = AS * GLYPHS.length; c.height = AS;
    const x = c.getContext('2d');
    x.fillStyle = COL[key];
    for (let i = 0; i < GLYPHS.length; i++) letters[GLYPHS[i]].forEach((bits, row) => {
      for (let j = 0; j < 5; j++) if (bits & (16 >> j)) x.fillRect(i * AS + j + 2, row + 2, 1, 1);
    });
    atlas[key] = c;
  }
}
function glyph(key, ch, sx, sy, size) {
  const i = GLYPHS.indexOf(ch);
  ctx.drawImage(atlas[key], i * AS, 0, AS, AS, sx, sy, size, size);
}

// Geometry stays in design pixels. Each row below is [source frame, value].
// Linear interpolation between measured waypoints preserves asymmetric moves.
const F = (x, y, c, aH, aV, ruler = 0, tk = 1, lw = 3) =>
  ({ x0: x, y0: y, x1: W - x, y1: H - y, c, aH, aV, ruler, tk, lw });
const BR = F(29, 40, 37, 65, 66, 0, 1, 3.5);
const BOX = { ...F(278, 285, 38, 74, 75, 0, 1, 3.5), x1: 774, y1: 795 };
const WIDE = F(68, 70, 73, 458, 308, 1, 1, 3);
const TIGHT = F(290, 258, 50, 347, 173, 1, .82, 2.5);
const STREAM = { ...WIDE, tk: 1.9 };
const OCT = F(297, 352, 46, 172, 77, 0, 1, 2);
const T = {
  build: linear([[61, 0], [64, .12], [67, .39], [70, .57], [75, .75], [82, .88], [96, 1]]),
  squeeze: linear([[162, 0], [169, .06], [172, .19], [174, .375], [177, .66], [180, .86], [183, .955], [188, 1]]),
  release: linear([[261, 0], [265, .16], [268, .36], [271, .70], [273, .86], [276, .945], [282, 1]]),
  focus: linear([[404, 0], [408, .166], [411, .36], [413, .58], [415, .79], [418, .927], [424, 1],
    [466, 1], [472, .956], [478, .82], [482, .67], [486, .45], [491, .22], [495, .105], [500, .036], [506, 0]]),
  close: linear([[604, 0], [609, .095], [613, .26], [615, .39], [618, .66], [621, .86], [625, .96], [632, 1]]),
  inset: linear([[788, 0], [792, .11], [796, .29], [798, .435], [800, .63], [802, .79], [805, .91], [809, .965], [815, 1]]),
  expand: linear([[976, 0], [979, .07], [982, .315], [985, .52], [990, .71], [994, .81], [1001, .92], [1014, 1]]),
  grid: linear([[163, 313], [170, 322], [173, 337], [176, 363], [180, 387], [184, 398], [190, 400],
    [261, 400], [265, 495], [268, 614], [270, 741], [273, 900], [275, 950]]),
  pitch: linear([[276, W / 104], [295, 22], [317, 24], [326, 22], [343, W / 132],
    [408, W / 132], [413, 18], [416, 25], [419, 32], [424, 35.8], [471, 35.8],
    [478, 32.5], [483, 28], [488, 21], [494, 16], [501, W / 132]]),
  tileX: linear([[471, 526], [479, 610], [488, 690], [497, 710]]),
  tileY: linear([[404, 392], [411, 413], [416, 477], [420, 524], [425, 540],
    [473, 540], [480, 493], [488, 383], [496, 375]]),
  bars: linear([[621, 0], [624, .23], [628, .82], [631, 1], [783, 1], [785, .83], [788, .25], [790, 0]]),
  iris: linear([[796, 0], [797, 113], [798, 235], [799, 362], [801, 641], [803, 875], [806, 1160]]),
};
function frameAt(f) {
  if (f < 61) return null;
  if (f < 162) return mix({ ...WIDE, x0: -28, x1: W + 28, y0: 2, y1: H - 2, ruler: 0 }, WIDE, T.build(f));
  if (f < 261) return mix(WIDE, TIGHT, T.squeeze(f));
  if (f < 282) return mix(TIGHT, BR, T.release(f));
  if (f < 604) return mix(BR, BOX, T.focus(f));
  if (f < 788) return mix(BR, STREAM, T.close(f));
  if (f < 976) return mix(STREAM, OCT, T.inset(f));
  return mix(OCT, BR, T.expand(f));
}

// Beat times are seconds on the original clock, before any retiming.
const TEXT = [
  { lines: ['Lattice is', 'the private AI', 'model runtime'], align: 'center', x: 960, t0: 2.27, cps: 28, caret: 2.0, clear: ['instant', 5.40] },
  { lines: ['for secure', 'on-device', 'inference.'], align: 'center', x: 960, t0: 5.67, cps: 30, caret: 5.40, clear: ['instant', 9.0] },
  { lines: ['With Lattice,'], align: 'center', x: 960, t0: 9.37, cps: 26, caret: 9.22, clear: ['instant', 318/30] },
  { lines: ['agents draft, test, and ship code'], align: 'typing', x: 960, t0: 323/30, cps: 22, caret: 318/30, clear: ['instant', 400/30] },
  { lines: ['flag regressions,'], align: 'left', x: 922, t0: 13.57, cps: 22, caret: 13.4, clear: ['instant', 470/30] },
  { lines: ['and run on the', 'hardware you own.'], align: 'left', x: 160, t0: 476/30, cps: 27, caret: 472/30, clear: ['backspace', 19.8] },
  { lines: ['Scale what\u2019s possible', 'across your organization'], align: 'left', x: 195, t0: 643/30, cps: 28, caret: 636/30, clear: ['instant', 710/30] },
  { lines: ['without giving up on', 'privacy or control.'], align: 'right', x: 1738, t0: 716/30, cps: 28, caret: 711/30, clear: ['dissolve', 785/30] },
  { lines: ['Plan your self-hosted', 'rollout today'], align: 'center', x: 960, t0: 27.05, cps: 26, caret: 26.85, clear: ['dissolve', 908/30] },
  { lines: ['Linux, macOS or cluster', 'from spring 2027.'], align: 'center', x: 960, t0: 916/30, cps: 30, caret: 913/30, clear: ['dissolve', 977/30] },
];
const TS = 80, LH = 73, CAP = 57, PAUSE = 0.09;

// Build related strokes as units. The same arc or cell can drop out and return.
const PARTS = [
  { start: 63, gaps: [66, 67, 71], path: [[-2.5, -1.5], [-1.5, -1.5], [-1.5, -.5], [-2.5, -.5], [-2.5, -1.5]] },
  { start: 65, gaps: [68, 73], path: [[.5, .5], [2.5, 2.5]] },
  { start: 66, gaps: [69, 70], path: [[1.5, -.5], [2.5, -.5], [2.5, .5], [1.5, .5], [1.5, -.5]] },
  { start: 68, gaps: [71, 72], path: [[.5, -.5], [2.5, -2.5]] },
  { start: 69, gaps: [71, 72, 73, 76], arc: true },
  { start: 69, gaps: [70, 73, 76], path: [[-.5, 2], [-.5, .5], [.5, .5], [.5, 2]] },
  { start: 74, gaps: [76], path: [[-.5, -2], [-.5, -.5], [.5, -.5], [.5, -2]] },
  { start: 77, gaps: [80, 81], path: [[-.5, -.5], [-2.5, -2.5]] },
  { start: 79, gaps: [80, 81, 85], path: [[-.5, .5], [-2.5, 2.5]] },
];
for (const sign of [-1, 1]) {
  for (const cell of [.5, 1.5]) PARTS.push({ start: 77, gaps: cell === .5 ? [80, 81] : [82, 83],
    path: [[-4, sign * cell], [4, sign * cell]] });
  for (const cell of [1.5, 2.5]) PARTS.push({ start: sign === -1 ? 76 : 78, gaps: [80, 81, 84],
    path: [[sign * cell, -3], [sign * cell, 3]] });
}
function drawConstruction(f) {
  if (f < 63 || f >= 275) return;
  const g = T.grid(f);
  ctx.save();
  ctx.translate(960, 540);
  PARTS.forEach((s, id) => {
    if (f < s.start || s.gaps.includes(f)) return;
    if (f >= 264 && id !== 9 && f > 267 + hash(id, 42) * 8) return;
    const flash = (f >= 167 && f <= 183) || f >= 264;
    const hot = flash && hash(id, f, 5) < .24;
    if (flash && !hot && hash(id, f, 11) < .16 && f < 273) return;
    ctx.lineWidth = hot ? 5 : 2.45;
    ctx.strokeStyle = hot ? COL.flash : COL.orange;
    if (f < 76 && !s.arc && id < 3) ctx.lineWidth = 1.65;
    ctx.beginPath();
    if (s.arc) ctx.arc(0, 0, 2.5 * g, 0, Math.PI * 2);
    else for (const [x, y] of s.path) ctx.lineTo(x * g, y * g);
    ctx.stroke();
  });
  ctx.restore();
}

function drawFrame(r, f) {
  if (!r) return;
  const { x0, y0, x1, y1, c, aH, aV } = r;
  ctx.save();
  ctx.strokeStyle = COL.line; ctx.lineWidth = r.lw; ctx.beginPath();
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const x = sx < 0 ? x0 : x1, y = sy < 0 ? y0 : y1;
    ctx.moveTo(x - sx * (c + aH), y);
    ctx.lineTo(x - sx * c, y); ctx.lineTo(x, y - sy * c);
    ctx.lineTo(x, y - sy * (c + aV));
  }
  ctx.stroke();
  if (r.ruler > 0 && f < 788 && (f < 604 || f >= 617)) {
    const p = f < 162 ? prog(f, 68, 81) : f > 604 ? prog(f, 619, 628) : r.ruler;
    const extent = (x1 - x0) / 2 - c - aH;
    ctx.beginPath(); ctx.lineWidth = 2.6;
    for (let i = -12; i <= 12; i++) {
      if (Math.abs(i) > p * 12 && Math.abs(i) !== 12) continue;
      const x = 960 + i * extent / 12;
      const h = (i === 0 ? 14 : 4 + hash(i, Math.floor(f / 5)) * 6) * r.tk;
      for (const y of [y0, y1]) { ctx.moveTo(x, y - h); ctx.lineTo(x, y + h); }
    }
    for (let i = -3; i <= 3; i++) {
      if (Math.abs(i) > p * 3 && Math.abs(i) !== 3) continue;
      const y = 540 + i * (540 - y0 - c - aV) / 3;
      const w = (i === 0 ? 12 : 4 + hash(i, 83) * 5) * r.tk;
      for (const x of [x0, x1]) { ctx.moveTo(x - w, y); ctx.lineTo(x + w, y); }
    }
    ctx.stroke();
  }
  ctx.restore();
}

// The rulers detach from the shrinking inner frame. Their ticks compress as
// they travel outwards, then stay pinned to the screen through the lockup.
function drawScreenRulers(f) {
  if (f < 788) return;
  const p = T.inset(f), dx = mix(31, 14, p), dy = mix(33, 18, p);
  ctx.strokeStyle = COL.line; ctx.lineWidth = 2.5; ctx.beginPath();
  for (const sign of [-1, 1]) {
    const y = 540 + sign * mix(470, 489, p), x = 960 + sign * mix(892, 918, p);
    for (let i = -13; i <= 13; i++) {
      const h = 7 + 13 * vnoise(i * 2.7, f / 7, 3), u = 960 + i * dx;
      ctx.moveTo(u, y - h); ctx.lineTo(u, y + h);
    }
    for (let i = -6; i <= 6; i++) {
      if (Math.abs(i) > 3 + 3 * p) continue;
      const w = 6 + 13 * vnoise(i * 2.7, f / 7, 9), v = 540 + i * dy;
      ctx.moveTo(x - w, v); ctx.lineTo(x + w, v);
    }
  }
  ctx.stroke();
}
function drawSquares(f) {
  if (f < 272 || (f >= 614 && f < 793)) return;
  const p = T.focus(f), size = 28 - 14 * p;
  const r = mix(BR, BOX, p);
  ctx.fillStyle = COL.orange;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const x = sx < 0 ? r.x0 : r.x1, y = sy < 0 ? r.y0 : r.y1;
    const square = (a, b) => ctx.fillRect(a - size / 2, b - size / 2, size, size);
    square(x - sx * mix(299, 145, p), y - sy * size / 2);
    if ((f >= 274 && f < 610) || f >= 797) square(x - sx * size / 2, 540 + sy * mix(177, 103, p));
  }
}

// All silhouettes are sampled onto a screen-facing grid. Positive intensity
// selects mint, negative selects blue. No glyph, including one on a sloping
// face, is ever sheared, spun or projected as an individual sprite.
const wrap = (x, n) => x - Math.floor(x / n) * n;
const fract = x => wrap(x, 1);
const rad = degrees => degrees * Math.PI / 180;
const CELL = W / 132;
function ink(i, j, x, y, cell, level, f, orange = false) {
  const a = Math.abs(level);
  if (a < .055) return;
  const phase = Math.floor(f / 5 + hash(i, j, 3));
  const h = hash(i, j, phase);
  const shade = a + .22 * (h - .5);
  if (shade < .07) return;
  let key, symbols;
  if (orange) {
    key = h < .18 ? 'clumpDim' : h < .44 ? 'clump' : 'orange';
    symbols = '#NR@O/\\-';
  } else if (level < 0) {
    key = shade > .66 ? 'b1' : shade > .36 ? 'b0' : 'faint';
    symbols = shade > .8 ? 'ON' : shade > .55 ? '*+' : shade > .32 ? '/\\|' : '-.';
  } else {
    key = shade > .87 ? 'g3' : shade > .62 ? 'g2' : shade > .38 ? 'g1' : 'g0';
    symbols = shade > .92 ? '#N' : shade > .74 ? 'RO#' : shade > .56 ? 'ONR' : shade > .36 ? 'N/\\' : '/\\-';
  }
  const char = symbols[Math.floor(hash(i, j, phase + 81) * symbols.length)];
  glyph(key, char, x - cell / 2, y - cell / 2, cell);
}

// Loose specks harden into connected groups of ten-by-ten tiles. The camera
// follows the same world cell from the first orange flash to the pullback.
function tileField(i, j, x, y, f) {
  const u = Math.floor(i / 10), v = Math.floor(j / 10);
  const n = fbm(i / 9 + f / 80, j / 8 - f / 65, 11);
  const rim = sstep(260, 680, Math.hypot(x - 960, (y - 540) * 1.6));
  const cluster = Math.max(0, 1 - Math.hypot((x - 1490) / 680, (y - 330) / 240));
  const gather = sstep(281, 318, f);
  const loose = sstep(.58, .785, n + cluster * gather * .31) * rim *
    (.79 + .21 * sstep(275, 305, f)) * (.38 + .62 * hash(i, j, 1));
  const group = vnoise(u * .83 + f / 100, v * .75, 4);
  const wave = sstep(354, 375, f) * (1 - sstep(372, 383, f));
  const hot = (1 - sstep(321, 339, f)) + wave * (1 - sstep(380, 1150, x));
  const tiled = sstep(305, 340, f);
  let visible = group > .49;
  if (f >= 377) visible = (u === 1 && (v === -1 || v === 0)) ||
    (u === 0 && v === 1) || (u === -1 && v === -1) || (u === 4 && v >= 0) ||
    ((v === 1 || v === 2) && u >= 2 && u < 8) || (group > .72 && f < 408);
  const density = mix(loose, visible ? sstep(.28, .62, n) : 0, tiled);
  const blue = visible ? .3 + .39 * vnoise(u, v, 7) : .35;
  if (f > 376 && f < 418 && visible && (u === 0 || u === 3) && n > .54) return n * (1 - sstep(404, 418, f));
  if (hot > .05 && density * hot > .16 && hash(i, j, 41) < .20 + .8 * sstep(275, 310, f)) {
    return mix(Math.sqrt(density * hot), density * hot, gather);
  }
  if (hash(i, j, 45) < mix(.16 * rim + loose, visible ? .8 : 0, tiled)) return -blue;
  return 0;
}

// Pose is fitted to the silhouettes. The projection uses parallel axes.
// Each tile has an x and depth index, and each shelf has its own elevation.
const pose = linear([
  [505, [0, 0]], [509, [5, 4]], [512, [16, 13]], [516, [31, 26]],
  [521, [38, 32]], [528, [40, 34]], [591, [40, 34]], [595, [36, 30]],
  [597, [27, 21]], [599, [12, 9]], [600, [0, 0]], [602, [-19, 18]],
  [604, [-38, 32]], [606, [-48, 30]], [608, [-65, 13]], [610, [-90, 0]],
]);
function projection(f, pitch = CELL) {
  const [yaw, elevation] = pose(f);
  const s = Math.sin(rad(yaw)), c = Math.cos(rad(yaw));
  const sn = Math.sin(rad(elevation)), cs = Math.cos(rad(elevation));
  const side = 12 * pitch;
  return {
    x: [side * c, side * s * sn],
    z: [-side * s, side * c * sn],
    y: [0, side * cs],
    cx: 1100 + 114 * sstep(598, 608, f), cy: 540,
  };
}
function project(p, u, v, z) {
  return [p.cx + p.x[0] * u + p.z[0] * z, p.cy + p.x[1] * u + p.y[1] * v + p.z[1] * z];
}

// Rasterize the top, front and return of each separated shelf into the
// same cell buffer. Later facets occlude earlier ones, gaps expose depth.
function cubeField(f, cell, ox, oy, cols, rows) {
  const grid = new Float32Array(cols * rows);
  const p = projection(f, cell), turn = Math.abs(p.z[0]) / (cell * 12);
  const sign = p.z[0] > 0 ? -1 : 1;
  // Rows pack together as the stack passes through its front view. In
  // that instant the lit area spreads sideways into two adjoining columns.
  const spread = sstep(592, 600, f) * (1 - sstep(601, 607, f));
  const layer = 2.22 - .63 * spread;
  function facet(origin, a, b, width, height, face, k, lit) {
    const det = a[0] * b[1] - b[0] * a[1];
    if (Math.abs(det) < 1) return;
    const ax = a[0] * width, bx = b[0] * height, ay = a[1] * width, by = b[1] * height;
    const x0 = Math.max(0, Math.ceil((origin[0] + Math.min(0, ax) + Math.min(0, bx) - ox) / cell));
    const y0 = Math.max(0, Math.ceil((origin[1] + Math.min(0, ay) + Math.min(0, by) - oy) / cell));
    const x1 = Math.min(cols, Math.ceil((origin[0] + Math.max(0, ax) + Math.max(0, bx) - ox) / cell));
    const y1 = Math.min(rows, Math.ceil((origin[1] + Math.max(0, ay) + Math.max(0, by) - oy) / cell));
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      const x = ox + i * cell, y = oy + j * cell;
      const dx = x - origin[0], dy = y - origin[1];
      const local = (dx * b[1] - dy * b[0]) / det, v = (dy * a[0] - dx * a[1]) / det;
      if (local < 0 || local >= width || v < 0 || v >= height) continue;
      // When a different side comes into view, keep the old face texture
      // registered to world x instead of mirroring it at the zero crossing.
      const u = sign < 0 && face !== 2 ? width - local : local;
      const fu = fract(u), fv = fract(v), rim = Math.min(fu, fv, 1 - fu, 1 - fv);
      if (rim < .055 && !lit) continue;
      if (lit && rim < .038) { grid[j * cols + i] = -.32; continue; }
      const edge = rim < .15;
      // Highlight a few modules on each shelf, leaving openings in the stack.
      // Project their faces using the same axes as the darker racks.
      const glint = vnoise(u * 1.3 + f / 43, v * 1.45 + k * .12, 77);
      const shade = (.25 + glint * .23 + (edge ? .18 : 0)) * (face === 1 ? 1 : .78);
      if (!lit) {
        const spark = Math.abs(x - 760) < 120 && glint > .55;
        const highlight = sstep(601, 611, f) * (edge ? .47 : .14) + .22 * (1 - sstep(482, 499, f));
        grid[j * cols + i] = -(shade + highlight + (spark ? .24 : 0));
        continue;
      }
      const pool = fbm(u * 1.16 + f / 40, v * 1.48 - f / 48 + k * .05, 33 + face);
      const border = Math.min(u, width - u, v, height - v);
      const ridge = border < .165 || (face === 0 && (u > width - .35 || v > height - .35));
      const inside = face === 0 ? 1.035 : face === 1 ? .89 : .76;
      const flicker = .12 * Math.sin(f * .139 + 2 * u + v * 4);
      const light = (pool + flicker) * inside + (ridge ? .26 : 0) + (edge ? .08 : 0);
      const fade = 1 - sstep(605, 616, f);
      const active = sstep(470, 483, f) * fade;
      const cutoff = .445 - .045 * spread + .10 * sstep(507, 525, f) * (1 - sstep(593, 602, f))
        + .14 * (1 - sstep(506, 523, f)) + .04 * sstep(601, 604, f) - .085 * sstep(607, 610, f);
      const breakup = .14 * (vnoise(u * 2.6 - f / 21, v * 3.6, 37) - .33);
      const borderLight = face === 1 && v < .22 ? .19 : 0;
      // As the facets straighten, the gaps read as rows of square modules.
      const open = 1 - sstep(.08, .47, turn);
      const seam = (1 - sstep(.08 - .01 * spread, .15 - .015 * spread, rim)) * open;
      const vacant = hash(Math.floor(u), Math.floor(v), face + 3 * k) < .16;
      if (!vacant && light + borderLight > cutoff + breakup + seam + (lit === 2 ? .09 : 0)) {
        const gain = lit === 2 ? .78 * (1 - spread) : 1;
        grid[j * cols + i] = gain * active * clamp(.47 + (light + borderLight - cutoff) * 1.76);
      } else grid[j * cols + i] = -.31;
    }
  }
  const across = p.x.map(n => n * sign);
  const depth = p.z;
  function rack(center, width, count, height, lit) {
    for (let k = -5; k <= 5; k++) {
      const y = k * layer - height / 2 + .59 * spread;
      const corner = (u, z) => {
        const [x0, y0] = project(p, sign * u, y, z);
        return [x0 + center - p.cx, y0];
      };
      const a = width / 2, b = count / 2;
      facet(corner(-a, -b), across, depth, width, count, 0, k, lit);
      facet(corner(-a, b), across, p.y, width, height, 1, k, lit);
      facet(corner(a, -b), depth, p.y, count, height, 2, k, lit);
    }
  }
  rack(p.cx, 8, 6, 1.85 - .49 * spread, 0);
  const center = 1320 - turn * 142 + 460 * sstep(598, 608, f) + 335 * (1 - sstep(481, 501, f));
  rack(center - 105 * spread, 3 + 1.7 * spread, 2, 1.56 - .32 * spread, 1);
  rack(center + 485, 1, 1, .45, 2);
  return grid;
}

// The last face shears up and right. Subdivide the rows into families of
// threads. One travelling bend and a shared speed keep each family together.
const SLOPE = .424;
const families = [323, 491, 660, 832, 1009, 1162, 1338, 1510];
const strands = families.flatMap((base, k) => [0, 22, 61, 109].map((offset, m) => ({
  k, m, base: base + offset, speed: [18, 22, 32, 46][(k + m) % 4],
  phase: hash(k, m, 37) * 1900, width: [19, 14, 17, 11][m],
})));
const shear = linear([[609, 0], [611, .10], [613, .29], [616, SLOPE]]);
function strandY(s, x, f) {
  const travel = x - (f - 616) * s.speed;
  const bend = 6 * Math.sin((travel + s.k * 175) / 204) + 3 * Math.sin((travel + s.phase) / 96);
  return s.base - SLOPE * x + bend;
}
function streamerCrest(x, f) {
  const peak = mix(1410, 497, sstep(705, 736, f));
  return 1 - sstep(90, 1120, Math.abs(x - peak));
}
function streamerField(x, y, f) {
  const v = y + x * SLOPE;
  const crest = streamerCrest(x, f);
  let intensity = 0;
  for (const s of strands) {
    if (Math.abs(v - s.base) > 35) continue;
    const d = Math.abs(y - strandY(s, x, f));
    const length = 560 + 65 * s.m;
    const along = wrap(x - s.speed * (f - 616) - s.phase, length + 295);
    const envelope = sstep(0, length * .76, along) * (1 - sstep(length * .88, length, along));
    const width = s.width * (.42 + .72 * envelope);
    const spine = 1 - sstep(0, width, d);
    const edge = .14 + .86 * envelope;
    intensity = Math.max(intensity, spine * edge);
  }
  if (intensity > .20 + .26 * (1 - crest)) return Math.sqrt(intensity) * (.62 + .5 * crest);
  const trail = vnoise((x - f * 24) / 230, v / 24, 9);
  return trail > .44 ? -(.16 + .48 * trail) : 0;
}
function drawStreamBars(f, clearance) {
  const opacity = T.bars(f);
  if (opacity <= 0) return;
  ctx.fillStyle = COL.orange;
  for (const s of strands) {
    // Width and velocity are independent. No rounding to the lattice here.
    const length = 560 + 65 * s.m, period = length + 295;
    for (let n = 0; n < 3; n++) {
      const seed = n * 4 + s.m, h = hash(s.k, seed, 75);
      const start = s.phase + length * (.38 + h * .56);
      const first = wrap(start + s.speed * (f - 616) + 80, period) - 80;
      for (let x = first; x < W + 80; x += period) {
        const y = strandY(s, x, f) + (hash(s.k, seed, 77) - .5) * 54;
        if (y < -10 || y > H + 10) continue;
        const w = CELL * (2 + Math.floor(hash(s.k, seed, 76) * 4));
        const fade = .17 + .83 * sstep(.19, .61, vnoise(x / 255, s.k * 10 + seed, 2)
          + .32 * (streamerCrest(x, f) - .55));
        ctx.globalAlpha = opacity * fade * clearance(x, y, w / 2);
        ctx.fillRect(x - w / 2, y - 6.5, w, 13);
      }
    }
  }
  ctx.globalAlpha = 1;
}

// A slow clockwise turn brings the closing vanishing point back to the opener.
// Narrow blue spokes live between broad, interrupted mint fans.
const fans = [
  [-165, 12], [-151, 7], [-131, 6], [-108, 3], [-82, 3], [-51, 8],
  [-21, 9], [-8, 6], [0, 4], [12, 5], [23, 7], [48, 5], [80, 5],
  [101, 7], [124, 3], [143, 4], [160, 10], [174, 7],
];
function radialField(x, y, f) {
  const dx = x - 960, dy = y - 540, r = Math.hypot(dx, dy);
  if (r < 147) return 0;
  const angle = Math.atan2(dy, dx) / Math.PI * 180 - (f - 838) * .071;
  const roll = r - f * 7;
  let best = 0, n = 0;
  for (let k = 0; k < fans.length; k++) {
    const [a, w] = fans[k];
    const d = Math.abs(wrap(angle - a + 180, 360) - 180);
    const value = 1 - d / w;
    if (value > best) { best = value; n = k; }
  }
  const ramp = sstep(182, 560, r);
  const pulse = .6 + .4 * vnoise(roll / 145, n * 1.8, 5);
  const energy = ramp * pulse * sstep(.18, .83, best);
  if (energy > .23 && fans[n][1] > 3) return energy * (.86 + .14 * sstep(975, 1020, f));
  return Math.abs(wrap(angle, 11) - 5.5) < .91 ? -.61 * ramp : 0;
}
function drawRadial(f, clearance) {
  const c = W / 104, phase = f < 60 ? f + 1080 : f;
  const fade = .33 + .67 * sstep(955, 1030, phase), iris = T.iris(f);
  for (let j = 0; j * c < H; j++) for (let i = 0; i < 104; i++) {
    const x = (i + .5) * c, y = (j + .5) * c;
    const r = Math.hypot(x - 960, y - 540);
    if (f >= 796 && r > iris) continue;
    const level = radialField(x, y, phase) * clearance(x, y, 0);
    if (level > 0 && hash(i, j, 97) > .39 + .61 * fade) continue;
    ink(i, j, x, y, c, level, phase);
    // Opening bars blink at fixed positions. Only the later bars travel.
    if (f < 60 && level > .26 && hash(i, j, 52) < .074 &&
        hash(i, j, Math.floor(f / 4) + 270) < .56 && clearance(x, y, 45) > .95) {
      ctx.fillStyle = COL.orange;
      ctx.fillRect(x, y - 8, c * (2 + Math.floor(hash(i, j, 53) * 4)), 16);
    }
  }
}

function drawField(f, clearance) {
  if (f < 60 || f >= 797) drawRadial(f, clearance);
  if (f < 221 || f >= 806) return;
  const cell = T.pitch(f), tileX = T.tileX(f), tileY = T.tileY(f);
  // Keep tile (0,0) registered with the lens even as the pitch changes.
  const left = Math.floor(-tileX / cell), top = Math.floor(-tileY / cell);
  const ox = tileX + (left + .5) * cell, oy = tileY + (top + .5) * cell;
  const cols = Math.ceil(W / cell) + 2, rows = Math.ceil(H / cell) + 2;
  const cube = f >= 472 && f < 621 ? cubeField(f, cell, ox, oy, cols, rows) : null;
  const tilt = shear(f), iris = T.iris(f);
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
    const x = ox + col * cell, y = oy + row * cell;
    const i = left + col + 5, j = top + row + 5;
    if (f >= 797 && Math.hypot(x - 960, y - 540) <= iris) continue;
    const mask = clearance(x, y, 0);
    if (mask === 0) continue;
    let level = 0;
    if (f < 497) {
      if (f >= 377 && i >= 0 && i < 10 && j >= 0 && j < 10) {
        if (hash(i, j, 98) > .12 && hash(i, j, 35) < prog(f, 376, 381) * (1 - prog(f, 489, 497))) {
          const orange = i + hash(i, j, 38) > 10 * prog(f, 450, 456);
          ink(i, j, x, y, cell, (.45 + .55 * hash(i, j, 39)) * mask, f, orange);
        }
        continue;
      }
      level = tileField(i, j, x, y, f) * sstep(221, 242, f);
    }
    if (cube) {
      const sweep = sstep(0, 1, (f - 469) / 12 + (x - W) / 1700 + (y - 540) / 1800);
      // Read the same projected shelves at a growing shear before stretching
      // their bright rows into parallel travelling threads.
      const yy = row + Math.round((x - 1160) * tilt / cell);
      const value = cube[yy * cols + col] || 0;
      level = mix(level, value, sweep);
    }
    if (f >= 611) {
      const lift = sstep(0, 1, (f - 609) / 6 - (W - x) / W * .86);
      const flow = streamerField(x, y, f);
      const stream = flow * (1 + (flow < 0 ? .32 : .025) * sstep(789, 798, f));
      level = mix(level, stream, lift);
    }
    ink(i, j, x, y, cell, level * mask, f);
  }
  drawStreamBars(f, clearance);
}

// ---------- type ----------
const layoutCache = new Map();
function layout(spec) {
  if (layoutCache.has(spec)) return layoutCache.get(spec);
  setTextFont();
  const n = spec.lines.length, top = 540 - (n - 1) * LH / 2 + CAP / 2;
  const L = spec.lines.map((s, i) => {
    const w = ctx.measureText(s).width;
    const left = spec.align === 'typing' ? spec.x : spec.align === 'center' ? spec.x - w / 2 : spec.align === 'right' ? spec.x - w : spec.x;
    const offs = []; for (let k = 0; k <= s.length; k++) offs.push(ctx.measureText(s.slice(0, k)).width);
    return { s, w, left, base: top + i * LH, offs };
  });
  let acc = 0; L.forEach(l => { l.start = acc; acc += l.s.length; });
  layoutCache.set(spec, L); return L;
}
function setTextFont(px = TS) { ctx.font = `500 ${px}px "${FONT}"`; ctx.letterSpacing = `${-0.022 * px}px`; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; }
function caretAt(x, base, since) {
  const on = since < 0.45 || Math.floor((since - 0.45) / 0.5) % 2 === 1;
  if (!on) return;
  ctx.fillStyle = COL.orange; ctx.fillRect(x, base - 62, 10, 67);
}
function drawText(t) {
  // the active beat: last one whose caret time has started
  let spec = null; for (const s of beats) if (t >= s.caret) spec = s;
  if (!spec) return;
  const [ctype, tc] = spec.clear;
  if (ctype === 'instant' && t >= tc) return;
  if (t >= tc + .6) return;
  const L = layout(spec); setTextFont(); ctx.fillStyle = COL.text;
  let lastLine = 0, lastTime = spec.caret, typedAll = true;
  const vis = L.map((l, i) => {
    const n = clamp(Math.floor((t - spec.t0 - i * PAUSE) * spec.cps + 1e-6) - l.start + 1, 0, l.s.length);
    if (n > 0) { lastLine = i; lastTime = Math.max(lastTime, spec.t0 + i * PAUSE + (l.start + n - 1) / spec.cps); }
    if (n < l.s.length) typedAll = false;
    else if (i + 1 < L.length) lastLine = i + 1;
    return n;
  });
  const clearing = ctype !== 'instant' && t >= tc;
  L.forEach((l, i) => {
    let n = vis[i];
    if (clearing && ctype === 'backspace') n = Math.min(n, l.s.length - Math.max(0, Math.floor((t - tc - i * 0.13) * 66)));
    if (n <= 0) return;
    const x = spec.align === 'typing' ? spec.x - l.offs[n] / 2 : l.left;
    if (clearing && ctype === 'dissolve') {
      for (let k = 0; k < n; k++) if (t < tc + hash(i, k, 91) * 0.2) ctx.fillText(l.s[k], x + l.offs[k], l.base);
    } else ctx.fillText(l.s.slice(0, n), x, l.base);
  });
  if (!clearing) {
    const l = L[lastLine], n = vis[lastLine];
    caretAt(l.left + l.offs[n] * (spec.align === 'typing' ? .5 : 1) + (n ? 6 : 0), l.base, typedAll ? t - lastTime : 0);
  }
}
// lockups: original mark (chamfered square split into four tiles) + wordmark
function drawMark(cx, cy, s, k, f) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
  const h = s / 2, c = s * 0.26, g = s * 0.11;
  if (f >= 985 && f < 992) {
    // Reveal the four original tiles in reading order.
    ctx.beginPath();
    ctx.rect(-h, -h, f < 987 ? h : s, h);
    if (f >= 989) ctx.rect(-h, 0, h, h);
    ctx.clip();
  }
  ctx.fillStyle = COL.orange; ctx.beginPath();
  ctx.moveTo(-h + c, -h); ctx.lineTo(h - c, -h); ctx.lineTo(h, -h + c); ctx.lineTo(h, h - c); ctx.lineTo(h - c, h); ctx.lineTo(-h + c, h); ctx.lineTo(-h, h - c); ctx.lineTo(-h, -h + c); ctx.closePath(); ctx.fill();
  ctx.fillStyle = COL.bg; ctx.fillRect(-h - 1, -g / 2, s + 2, g); ctx.fillRect(-g / 2, -h - 1, g, s + 2);
  ctx.restore();
}
function drawLockup(t, word, typedFrom, markK) {
  const px = 112; setTextFont(px);
  const ww = ctx.measureText(word).width, ms = 86, gap = 26, total = ms + gap + ww, x0 = 960 - total / 2;
  const base = 540 + 0.71 * px / 2;
  drawMark(x0 + ms / 2, 540, ms, markK, Math.round(t * FPS));
  const n = typedFrom == null ? word.length : clamp(Math.floor((t - typedFrom) * 24 + 1e-6) + 1, 0, word.length);
  ctx.fillStyle = COL.text; if (n > 0) ctx.fillText(word.slice(0, n), x0 + ms + gap, base);
}

// Reserve space for copy in the field itself. The moving gap is visible even
// before the first character arrives. It affects glyphs and riders equally.
function clearanceAt(t, f) {
  const bounds = [];
  for (const spec of beats) {
    const [mode, end] = spec.clear;
    const start = spec.caret * FPS;
    const tail = end * FPS + (mode === 'instant' ? 0 : mode === 'dissolve' ? 6 : 12);
    const lead = start >= 620 && start < 790 ? 17 : 5;
    const weight = sstep(start - lead, start, f) * (1 - sstep(tail, tail + 9, f));
    if (!weight) continue;
    for (const l of layout(spec)) {
      const x = spec.align === 'typing' ? spec.x - l.w / 2 : l.left;
      let width = l.w;
      // During the pullback only reserve the characters already on screen.
      if (f >= 472 && f < 497 && spec.align === 'left') {
        const n = clamp(Math.floor((t - spec.t0) * spec.cps) + 1 - l.start, 0, l.s.length);
        width = mix(l.offs[n], width, sstep(490, 497, f));
      }
      bounds.push([x, l.base - CAP, x + width + 15, l.base + 16, weight]);
    }
  }
  if (f < 60 || f >= 984) {
    setTextFont(112);
    const half = (112 + ctx.measureText(word).width) / 2;
    bounds.push([960 - half, 491, 960 + half, 589, 1]);
  }
  const feather = f >= 615 && f < 797 ? 110 : 66;
  return (x, y, pad) => {
    let visible = 1;
    for (const [x0, y0, x1, y1, weight] of bounds) {
      const d = Math.max(x0 - x - pad, x - x1 - pad, y0 - y, y - y1);
      if (d < feather) visible = Math.min(visible, mix(1, sstep(14, feather, d), weight));
    }
    return visible;
  };
}

function renderAt(seconds) {
  const f = Math.floor(clamp(clock(seconds), 0, DUR * FPS - 1) + 1e-6);
  const t = f / FPS;
  ctx.globalAlpha = 1; ctx.fillStyle = COL.bg; ctx.fillRect(0, 0, W, H);
  drawField(f, clearanceAt(t, f));
  drawConstruction(f);
  drawScreenRulers(f);
  drawFrame(frameAt(f), f);
  drawSquares(f);
  if (f < 60) drawLockup(t, word, null, 1);
  if (f >= 985) drawLockup(t, word, 992 / FPS, outBack(prog(f, 984, 991)));
  drawText(t);
}

function makeClock(keys) {
  if (!keys) return t => t * FPS;
  if (keys.length < 2 || keys[0][0] !== 0 || keys.some(([t, f], i) => !Number.isFinite(t) || !Number.isFinite(f) ||
      t < 0 || f < 0 || f > DUR * FPS || (i && t <= keys[i - 1][0]))) {
    throw new Error('Start at zero seconds, increase time at each key, and keep frames in [0, 1080].');
  }
  return linear(keys);
}
let beats = TEXT, word = 'Lattice', clock = makeClock();
async function init(canvas, options = {}) {
  const { timeline, product = 'Lattice', text = TEXT.map(beat => ({
    ...beat, lines: beat.lines.map(line => line.replaceAll('Lattice', () => product)),
  })) } = options;
  clock = makeClock(timeline);
  beats = text;
  word = product;
  layoutCache.clear();
  ctx = canvas.getContext('2d', { alpha: false });
  await document.fonts.load(`500 80px "${FONT}"`);
  await document.fonts.ready;
  buildAtlas();
  return timeline ? timeline.at(-1)[0] : DUR;
}
const api = { init, renderAt, W, H, FPS, DUR, text: TEXT };
if (typeof window !== 'undefined') window.Promo = api;
if (typeof module !== 'undefined') module.exports = { ...api, T, frameAt, projection, project, cubeField, strands, strandY, makeClock };
})();
