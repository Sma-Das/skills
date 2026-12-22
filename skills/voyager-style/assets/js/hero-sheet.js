/**
 * Voyager Hero Scientific Sheet — Canvas 2D generative engine
 *
 * Replicates the visual architecture, 5-phase intro choreography (0–7s),
 * 25-second 5-keyframe quintic-smoothstep panel morphing, light/dark print
 * palettes, and draggable square registration handles with 1.25s cubic return
 * spring measured from openai.com/index/voyager/.
 */

export const SHEET_W = 3344;
export const SHEET_H = 1882;

export const INTRO_PHASES = Object.freeze([
  { name: "axes", start: 0, end: 1.35 },
  { name: "grid", start: 0.5, end: 2.1 },
  { name: "fields", start: 1.55, end: 3.45 },
  { name: "spirals", start: 2.05, end: 5.6 },
  { name: "strokes", start: 3.7, end: 7.0 },
]);

/**
 * Five balanced architectural sheet keyframes cycled every 25 seconds (5s each).
 * Columns: [sprayRight, leftBandRight, rightBandLeft, plotLeft, sineX, midY, splitY, emitterY]
 */
export const KEYFRAMES = Object.freeze([
  [336, 657, 2023, 2468, 2273, 940, 955, 205],
  [178, 368, 2270, 2650, 2454, 660, 825, 298],
  [222, 426, 1512, 1926, 1723, 1155, 500, 177],
  [235, 473, 1639, 1988, 1807, 748, 1328, 253],
  [410, 683, 1814, 2459, 2007, 1286, 784, 182],
]);

export const PALETTES = Object.freeze({
  light: {
    paper: "#fdfdfd",
    band: "#a4f0fb",
    spiralPaper: "#bbfc78",
    marks: "#007b5e",
    marksSoft: "rgba(0, 123, 94, 0.24)",
    marksFaint: "rgba(0, 123, 94, 0.14)",
    flow1: "#a4f0fb",
    flow2: "#4dc3af",
    flow3: "#bbfc78",
    edge1: "#007e8c",
    edge2: "#007b5e",
    edge3: "#377a23",
  },
  dark: {
    paper: "#010101",
    band: "#103a33",
    spiralPaper: "#244229",
    marks: "#c9fff3",
    marksSoft: "rgba(131, 229, 211, 0.28)",
    marksFaint: "rgba(131, 229, 211, 0.14)",
    flow1: "#114650",
    flow2: "#116851",
    flow3: "#466a29",
    edge1: "#c7f9ff",
    edge2: "#c9fff3",
    edge3: "#e2ffc3",
  },
});

export function clamp01(t) {
  return Math.max(0, Math.min(1, t));
}

/** Quintic smoothstep: t^3 * (10 + t * (6t - 15)) */
export function quintic(t) {
  const x = clamp01(t);
  return x * x * x * (10 + x * (6 * x - 15));
}

/** Smoothstep: t^2 * (3 - 2t) */
export function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1));
  return t * t * (3 - 2 * t);
}

/** Cubic release spring returning dragged handles to rest over 1.25s */
export function releaseSpring(elapsedSeconds) {
  const b = clamp01(elapsedSeconds / 1.25);
  return (1 - b) ** 3 * (1 + 2 * b);
}

/** Phase progress [0..1] for intro phase index (0..4) at time t (seconds) */
export function introProgress(phaseIndex, time) {
  const phase = INTRO_PHASES[phaseIndex];
  if (!phase) return 1;
  return clamp01((time - phase.start) / (phase.end - phase.start));
}

/**
 * Sample the 8 panel divider coordinates at ambient time `seconds`.
 * Vertical dividers transition over [1.42s..4.20s], horizontal over [1.15s..3.70s].
 */
export function samplePanels(seconds) {
  const c = Math.max(0, seconds) % 25;
  const idx = Math.floor(c / 5);
  const local = c - idx * 5;
  const a = KEYFRAMES[idx];
  const b = KEYFRAMES[(idx + 1) % KEYFRAMES.length];
  const tv = quintic((local - 1.42) / 2.78);
  const th = quintic((local - 1.15) / 2.55);
  const out = new Array(8);
  for (let i = 0; i < 8; i++) {
    const t = i < 5 ? tv : th;
    out[i] = a[i] + (b[i] - a[i]) * t;
  }
  return out;
}

/** Deterministic PRNG for reproducible particle/stipple fields */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildStaticSeeds() {
  const rand = mulberry32(20261221);
  // Left drifting hollow squares
  const spray = Array.from({ length: 165 }, (_, i) => ({
    u: rand(),
    v: rand(),
    phase: rand() * Math.PI * 2,
    speed: 0.55 + rand() * 0.7,
    size: 13 + rand() * 5,
    strand: i % 2 === 0 ? 1 : -1,
  }));
  // Lower-right stipple cloud (organic filament clusters)
  const stipple = Array.from({ length: 1350 }, (_, i) => {
    const u = rand();
    const v = rand();
    return {
      u,
      v,
      r: 3.1 + (i % 5 === 0 ? 1.8 : 0.7 * rand()),
      phase: rand() * Math.PI * 2,
    };
  });
  return { spray, stipple };
}

function isDarkTheme(el) {
  const root = el.closest(".vg-page") || document.documentElement;
  const forced = root.getAttribute("data-theme");
  if (forced === "dark") return true;
  if (forced === "light") return false;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

/** Curl-like eddy displacement for the central fluid plume & rays */
function eddyOffset(x, y, time, emitterDx, emitterDy) {
  const s1 = Math.sin(y * 0.0052 - time * 0.42 + x * 0.0018);
  const c1 = Math.cos(x * 0.0046 + time * 0.35 - y * 0.0021);
  const s2 = Math.sin(y * 0.0115 + x * 0.0063 + time * 0.62);
  const pull = Math.exp(-((y - 760) ** 2) / 520000);
  return {
    dx: (68 * s1 + 32 * s2 + emitterDx * 0.55 * pull),
    dy: (44 * c1 + 22 * Math.cos(y * 0.009 - time * 0.5) + emitterDy * 0.35 * pull),
  };
}

/**
 * Mount the Voyager interactive generative hero sheet inside `container`.
 * Expects `<canvas>` inside `container`; optionally `.vg-handles` and `[data-vg-hero-toggle]`.
 */
export function mountHeroSheet(container, options = {}) {
  const canvas = container.querySelector("canvas");
  if (!canvas) return { dispose() {} };
  const ctx = canvas.getContext("2d");
  if (!ctx) return { dispose() {} };

  const handlesHost = container.querySelector(".vg-handles");
  const toggleBtn = container.querySelector("[data-vg-hero-toggle]");
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const seeds = buildStaticSeeds();

  let paused = reducedMotion || Boolean(options.paused);
  let time =
    typeof options.initialTime === "number"
      ? options.initialTime
      : reducedMotion
        ? 8.2
        : 0;
  let lastFrame = 0;
  let rafId = 0;
  let visible = true;
  let width = 1280;
  let height = 540;

  // Interactive handle overrides with 1.25s spring return on release
  const handleState = {
    active: null, // 'source' | 'left' | 'right' | 'split'
    dx: 0,
    dy: 0,
    releasedAt: null,
    releaseDx: 0,
    releaseDy: 0,
    releaseKind: null,
  };

  // Create accessible draggable square handles
  const handleDefs = [
    { id: "source", label: "Drag flow emitter square (arrow keys to move, Escape to release)" },
    { id: "left", label: "Drag left column divider" },
    { id: "right", label: "Drag right column divider" },
    { id: "split", label: "Drag right panel horizontal divider" },
  ];
  const handleEls = new Map();

  if (handlesHost) {
    handlesHost.replaceChildren();
    for (const def of handleDefs) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "vg-handle";
      btn.dataset.kind = def.id;
      btn.setAttribute("aria-label", def.label);
      handlesHost.appendChild(btn);
      handleEls.set(def.id, btn);
    }
  }

  let dragPointer = null;
  let dragStart = null;
  let currentMarks = {};

  function beginDrag(kind, clientX, clientY, pointerId = null) {
    handleState.active = kind;
    handleState.releasedAt = null;
    handleState.dx = 0;
    handleState.dy = 0;
    dragPointer = pointerId;
    dragStart = { x: clientX, y: clientY };
    handlesHost?.setAttribute("data-dragging", "");
    handleEls.forEach((el, k) => el.toggleAttribute("data-selected", k === kind));
    schedule();
  }

  function moveDrag(clientX, clientY) {
    if (!handleState.active || !dragStart) return;
    const scaleX = SHEET_W / Math.max(1, width);
    const scaleY = SHEET_H / Math.max(1, height);
    const maxSheet = handleState.active === "source" ? 420 : 280;
    handleState.dx = Math.max(-maxSheet, Math.min(maxSheet, (clientX - dragStart.x) * scaleX));
    handleState.dy = Math.max(-maxSheet, Math.min(maxSheet, (clientY - dragStart.y) * scaleY));
    schedule();
  }

  function releaseDrag() {
    if (!handleState.active) return;
    handleState.releaseKind = handleState.active;
    handleState.releaseDx = handleState.dx;
    handleState.releaseDy = handleState.dy;
    handleState.releasedAt = performance.now() / 1000;
    handleState.active = null;
    dragPointer = null;
    dragStart = null;
    handlesHost?.removeAttribute("data-dragging");
    handleEls.forEach((el) => el.removeAttribute("data-selected"));
    schedule();
  }

  const ac = new AbortController();
  const sig = { signal: ac.signal };

  if (handlesHost) {
    handlesHost.addEventListener("pointerdown", (e) => {
      const btn = e.target.closest(".vg-handle");
      if (!btn || e.button !== 0) return;
      e.preventDefault();
      btn.setPointerCapture(e.pointerId);
      beginDrag(btn.dataset.kind, e.clientX, e.clientY, e.pointerId);
    }, sig);

    handlesHost.addEventListener("pointermove", (e) => {
      if (dragPointer !== null && e.pointerId === dragPointer) {
        moveDrag(e.clientX, e.clientY);
      }
    }, sig);

    handlesHost.addEventListener("pointerup", (e) => {
      if (dragPointer !== null && e.pointerId === dragPointer) releaseDrag();
    }, sig);

    handlesHost.addEventListener("pointercancel", releaseDrag, sig);

    handlesHost.addEventListener("keydown", (e) => {
      const btn = e.target.closest(".vg-handle");
      if (!btn) return;
      if (e.key === "Escape") {
        releaseDrag();
        return;
      }
      if (!e.key.startsWith("Arrow")) return;
      e.preventDefault();
      const kind = btn.dataset.kind;
      const step = e.shiftKey ? 90 : 32;
      if (handleState.active !== kind) {
        handleState.active = kind;
        handleState.dx = 0;
        handleState.dy = 0;
        handleState.releasedAt = null;
      }
      if (e.key === "ArrowRight") handleState.dx = Math.min(360, handleState.dx + step);
      if (e.key === "ArrowLeft") handleState.dx = Math.max(-360, handleState.dx - step);
      if (e.key === "ArrowDown") handleState.dy = Math.min(360, handleState.dy + step);
      if (e.key === "ArrowUp") handleState.dy = Math.max(-360, handleState.dy - step);
      btn.setAttribute("data-selected", "");
      schedule();
    }, sig);

    handlesHost.addEventListener("focusout", () => {
      if (dragPointer === null && handleState.active) releaseDrag();
    }, sig);
  }

  function updateToggleUI() {
    if (!toggleBtn) return;
    toggleBtn.setAttribute("aria-pressed", String(paused));
    toggleBtn.textContent = paused ? "Play" : "Pause";
    container.dataset.paused = String(paused);
  }

  if (toggleBtn) {
    updateToggleUI();
    toggleBtn.addEventListener("click", () => {
      paused = !paused;
      lastFrame = 0;
      updateToggleUI();
      if (!paused) schedule();
      else renderFrame(performance.now() / 1000);
    }, sig);
  }

  function getActiveOffset(kind, nowSec) {
    if (handleState.active === kind) {
      return { dx: handleState.dx, dy: handleState.dy, returning: false };
    }
    if (handleState.releaseKind === kind && handleState.releasedAt !== null) {
      const s = releaseSpring(nowSec - handleState.releasedAt);
      if (s > 0.002) {
        return { dx: handleState.releaseDx * s, dy: handleState.releaseDy * s, returning: true };
      }
      handleState.releasedAt = null;
      handleState.releaseKind = null;
    }
    return { dx: 0, dy: 0, returning: false };
  }

  function drawGrid(x0, y0, x1, y1, stepX, stepY, color, alpha, reveal) {
    if (reveal <= 0.01 || x1 <= x0 || y1 <= y0) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, x1 - x0, y1 - y0);
    ctx.clip();
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha * reveal;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let x = Math.ceil(x0 / stepX) * stepX; x <= x1; x += stepX) {
      ctx.moveTo(x, y0);
      ctx.lineTo(x, y0 + (y1 - y0) * reveal);
    }
    for (let y = Math.ceil(y0 / stepY) * stepY; y <= y1; y += stepY) {
      ctx.moveTo(x0, y);
      ctx.lineTo(x0 + (x1 - x0) * reveal, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawSquareMark(x, y, size, color, reveal) {
    if (reveal <= 0.01) return;
    const s = size * reveal;
    ctx.fillStyle = color;
    ctx.fillRect(x - s / 2, y - s / 2, s, s);
  }

  function renderFrame(nowSec) {
    const pal = isDarkTheme(container) ? PALETTES.dark : PALETTES.light;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.max(1, Math.round(width * dpr));
    const ph = Math.max(1, Math.round(height * dpr));
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }

    ctx.save();
    ctx.setTransform(pw / SHEET_W, 0, 0, ph / SHEET_H, 0, 0);

    // 1. Paper ground
    ctx.fillStyle = pal.paper;
    ctx.fillRect(0, 0, SHEET_W, SHEET_H);

    // Intro choreography phases (0..1)
    const pAxes = introProgress(0, time);
    const pGrid = introProgress(1, time);
    const pFields = introProgress(2, time);
    const pSpirals = introProgress(3, time);
    const pStrokes = introProgress(4, time);

    // Sample 25s ambient panel layout + apply interactive drags
    const ambientT = Math.max(0, time - 7.0);
    const raw = samplePanels(ambientT);

    const offSource = getActiveOffset("source", nowSec);
    const offLeft = getActiveOffset("left", nowSec);
    const offRight = getActiveOffset("right", nowSec);
    const offSplit = getActiveOffset("split", nowSec);
    const anyReturning = offSource.returning || offLeft.returning || offRight.returning || offSplit.returning;

    const sprayRight = Math.max(160, Math.min(520, raw[0] + offLeft.dx * 0.4));
    const leftBandRight = Math.max(sprayRight + 170, Math.min(840, raw[1] + offLeft.dx));
    const rightBandLeft = Math.max(leftBandRight + 780, Math.min(2380, raw[2] + offRight.dx));
    const sineLeft = rightBandLeft + 240;
    const sineRight = Math.min(2760, raw[3] + offRight.dx * 0.65);
    const plotLeft = sineRight + 34;
    const midY = Math.max(520, Math.min(1380, raw[5] + offLeft.dy * 0.5));
    const splitY = Math.max(460, Math.min(1380, raw[6] + offSplit.dy));
    const emitterBaseX = leftBandRight + (rightBandLeft - leftBandRight) * 0.677;
    const emitterBaseY = raw[7] + 34;
    const emitterX = Math.max(leftBandRight + 110, Math.min(rightBandLeft - 110, emitterBaseX + offSource.dx));
    const emitterY = Math.max(110, Math.min(1480, emitterBaseY + offSource.dy));

    // 2. Left & right cyan ruled column bands
    const bandAlpha = smoothstep(0, 0.85, pGrid);
    if (bandAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = bandAlpha;
      ctx.fillStyle = pal.band;
      ctx.fillRect(sprayRight + 32, 0, leftBandRight - (sprayRight + 32), SHEET_H);
      ctx.fillRect(rightBandLeft, 0, sineLeft - 36 - rightBandLeft, SHEET_H);
      ctx.restore();
    }

    // Fine ruling inside cyan bands & sine strip
    drawGrid(sprayRight + 32, 0, leftBandRight, SHEET_H, 32, 32, pal.marks, 0.34, pGrid);
    drawGrid(rightBandLeft, 0, sineLeft - 36, SHEET_H, 32, 32, pal.marks, 0.34, pGrid);
    drawGrid(sineLeft, 0, sineRight, SHEET_H, 46, 46, pal.marks, 0.22, pGrid);

    // Subtle vertical pinstripe gutter between spray & left band
    if (pGrid > 0.05) {
      ctx.save();
      ctx.strokeStyle = pal.marks;
      ctx.globalAlpha = 0.22 * pGrid;
      ctx.lineWidth = 2;
      for (let x = sprayRight + 6; x < sprayRight + 32; x += 8) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, SHEET_H * pGrid);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. Far-left drifting hollow-square particle spray
    if (pFields > 0.01) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, sprayRight, SHEET_H);
      ctx.clip();
      ctx.strokeStyle = pal.marks;
      ctx.lineWidth = 2.6;
      for (const s of seeds.spray) {
        const y = ((s.v + time * 0.022 * s.speed) % 1.08 - 0.04) * SHEET_H;
        const helix = Math.sin(y * 0.0052 - time * 0.65 + s.phase) * 0.34 * s.strand;
        const x = sprayRight * (0.5 + (s.u - 0.5) * 0.78 + helix * 0.45);
        const fade = smoothstep(0, 0.14, y / SHEET_H) * (1 - smoothstep(0.88, 1.0, y / SHEET_H));
        ctx.globalAlpha = 0.78 * fade * pFields;
        const half = s.size * 0.5;
        ctx.strokeRect(x - half, y - half, s.size, s.size);
      }
      ctx.restore();
    }

    // 4. Center stage: subtle lower grid + radial dotted rays + swirling fluid contour plume
    ctx.save();
    ctx.beginPath();
    ctx.rect(leftBandRight, 0, rightBandLeft - leftBandRight, SHEET_H);
    ctx.clip();

    // Lower-right architectural subgrid in center panel
    drawGrid(
      leftBandRight + (rightBandLeft - leftBandRight) * 0.62,
      midY - 80,
      rightBandLeft,
      SHEET_H,
      58,
      58,
      pal.marks,
      0.24,
      pGrid,
    );

    // 4a. Radial dotted ray fan launching from the emitter square
    if (pFields > 0.01) {
      const rayCount = 46;
      const maxReach = 1480 * pFields;
      ctx.fillStyle = pal.marks;
      for (let i = 0; i < rayCount; i++) {
        const a = (i / rayCount) * Math.PI * 2;
        const rightBias = smoothstep(0, 1, Math.cos(a));
        for (let r = 34; r < maxReach; r += 20 + r * 0.012) {
          const twist = 0.92 / (1 + (r / 195) ** 1.55);
          const flex = Math.sin(a * 3 + r / 358 - time * 0.47);
          const bearing = a + 0.28 * Math.sin(a) + twist + (0.026 + 0.068 * rightBias) * flex;
          let px = emitterX + Math.cos(bearing) * r;
          let py = emitterY + Math.sin(bearing) * r;
          const ed = eddyOffset(px, py, time, offSource.dx, offSource.dy);
          const carry = smoothstep(120, 760, r) * 0.58;
          px += ed.dx * carry;
          py += ed.dy * carry;
          if (px < leftBandRight - 20 || px > rightBandLeft + 20 || py < -20 || py > SHEET_H + 20) continue;
          const dotAlpha = (1 - smoothstep(900, 1480, r)) * 0.78 * pFields;
          if (dotAlpha <= 0.02) continue;
          ctx.globalAlpha = dotAlpha;
          ctx.beginPath();
          ctx.arc(px, py, 2.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 4b. Swirling fluid contour plume (3 nested topographic strata: cyan -> turquoise -> lime)
    if (pSpirals > 0.01) {
      const plumeReveal = smoothstep(0, 0.85, pSpirals);
      const strokeReveal = smoothstep(0, 1, pStrokes);
      const plumeW = rightBandLeft - leftBandRight;

      // Five organic contour ribbons cascading & curling down-left from the emitter
      const ribbons = [
        { spread: 1.0, phase: 0.0, fill: pal.flow1, edge: pal.edge1, lw: 3.2, bias: -0.05 },
        { spread: 0.78, phase: 0.65, fill: pal.flow2, edge: pal.edge2, lw: 2.6, bias: 0.02 },
        { spread: 0.56, phase: 1.35, fill: pal.flow1, edge: pal.edge1, lw: 2.2, bias: -0.1 },
        { spread: 0.42, phase: 2.1, fill: pal.flow3, edge: pal.edge3, lw: 2.0, bias: 0.06 },
        { spread: 0.24, phase: 2.85, fill: pal.flow2, edge: pal.edge2, lw: 1.8, bias: -0.04 },
      ];

      for (const rib of ribbons) {
        const steps = 46;
        const leftPts = [];
        const rightPts = [];
        const maxS = plumeReveal;

        for (let i = 0; i <= steps; i++) {
          const t = (i / steps) * maxS;
          const y = emitterY + 38 + t * (SHEET_H - emitterY + 120);
          // S-curved plume spine drifting down and left into swirling eddies
          const driftX = -t * plumeW * 0.42 - Math.pow(t, 1.7) * plumeW * 0.16;
          const curl1 = Math.sin(t * 7.4 - time * 0.48 + rib.phase) * (90 + 250 * t) * rib.spread;
          const curl2 = Math.cos(t * 13.2 + time * 0.36 - rib.phase * 1.4) * (34 + 92 * t) * rib.spread;
          const ed = eddyOffset(emitterX + driftX, y, time, offSource.dx, offSource.dy);
          const cx = emitterX + driftX + curl1 + curl2 + ed.dx * (0.28 + 0.65 * t) + rib.bias * plumeW * t;
          const halfWidth =
            (22 + 230 * Math.pow(t, 0.85) * (0.72 + 0.45 * Math.sin(t * 10.5 + rib.phase - time * 0.3))) *
            rib.spread *
            smoothstep(0, 0.08, t);

          const dyCurl = Math.sin(t * 9.0 - time * 0.4 + rib.phase) * 28 * t;
          leftPts.push([cx - halfWidth, y + dyCurl]);
          rightPts.push([cx + halfWidth, y - dyCurl]);
        }

        ctx.beginPath();
        leftPts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
        for (let i = rightPts.length - 1; i >= 0; i--) {
          ctx.lineTo(rightPts[i][0], rightPts[i][1]);
        }
        ctx.closePath();

        // Paper halo knocks out background rays cleanly under the plume
        if (rib.spread > 0.9) {
          ctx.save();
          ctx.fillStyle = pal.paper;
          ctx.globalAlpha = 0.86 * plumeReveal;
          ctx.fill();
          ctx.restore();
        }

        // Translucent stratified wash
        ctx.save();
        ctx.fillStyle = rib.fill;
        ctx.globalAlpha = (rib.spread > 0.9 ? 0.52 : 0.62) * (0.4 + 0.6 * strokeReveal);
        ctx.fill();

        // Crisp topographic pen outline
        ctx.strokeStyle = rib.edge;
        ctx.lineWidth = rib.lw;
        ctx.globalAlpha = 0.88 * (0.25 + 0.75 * strokeReveal);
        ctx.stroke();

        // Internal contour hatch lines inside mid & warm strata
        if (rib.spread < 0.85 && strokeReveal > 0.15) {
          ctx.clip();
          ctx.strokeStyle = rib.edge;
          ctx.lineWidth = 1.3;
          ctx.globalAlpha = 0.34 * strokeReveal;
          for (let k = -2; k <= 2; k++) {
            ctx.beginPath();
            leftPts.forEach(([lx, ly], idx) => {
              const [rx, ry] = rightPts[idx];
              const f = 0.5 + k * 0.14;
              const hx = lx + (rx - lx) * f;
              const hy = ly + (ry - ly) * f;
              idx === 0 ? ctx.moveTo(hx, hy) : ctx.lineTo(hx, hy);
            });
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      // Floating rotated hollow sample squares riding the eddies
      const floaters = [
        [0.34, 0.25, 0.14],
        [0.24, 0.44, -0.06],
        [0.36, 0.45, 0.08],
        [0.72, 0.39, 0.34],
        [0.62, 0.72, -0.09],
      ];
      for (const [fx, fy, rot] of floaters) {
        const px = leftBandRight + fx * plumeW + Math.sin(time * 0.5 + fx * 9) * 14;
        const py = fy * SHEET_H + Math.cos(time * 0.4 + fy * 7) * 12;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rot + Math.sin(time * 0.3 + fx * 5) * 0.08);
        ctx.fillStyle = pal.paper;
        ctx.globalAlpha = 0.9 * plumeReveal;
        ctx.fillRect(-17, -17, 34, 34);
        ctx.strokeStyle = pal.marks;
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.9 * plumeReveal;
        ctx.strokeRect(-14, -14, 28, 28);
        ctx.restore();
      }
    }

    // Center emitter square stamp
    drawSquareMark(emitterX, emitterY, 54, pal.marks, smoothstep(0, 0.35, pAxes));
    ctx.restore();

    // 5. Sinusoidal telemetry wave trace (vertical channel)
    if (pGrid > 0.07) {
      const tipY = 36 + 1810 * smoothstep(0.07, 0.64, pGrid);
      const sineCx = (sineLeft + sineRight) * 0.5;
      const amp = Math.min(0.41 * (sineRight - sineLeft), 74) * smoothstep(0, 1, pFields);
      const period = 332;
      const k = (Math.PI * 2) / period;
      const phase = -Math.PI * 2 * ((time / 6) % 1);

      ctx.save();
      ctx.strokeStyle = pal.marks;
      ctx.lineWidth = 3.6;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      for (let y = 36; y <= tipY; y += 6) {
        const x = sineCx + amp * Math.sin(k * (y - 906) + phase);
        y === 36 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 6. Upper-right orbital spirograph panel
    drawGrid(plotLeft, 0, SHEET_W, splitY, 72, 72, pal.marks, 0.24, pGrid);
    if (pSpirals > 0.01 && splitY > 220) {
      const ocx = plotLeft + (SHEET_W - plotLeft) * 0.49;
      const ocy = splitY * 0.5;
      const rx = Math.min((SHEET_W - plotLeft) * 0.37, splitY * 0.42);
      const ry = rx * 0.47;
      const ringCount = 7;

      ctx.save();
      ctx.beginPath();
      ctx.rect(plotLeft, 0, SHEET_W - plotLeft, splitY);
      ctx.clip();
      ctx.translate(ocx, ocy);
      ctx.strokeStyle = pal.marks;
      ctx.lineWidth = 3.2;
      ctx.globalAlpha = 0.85 * smoothstep(0, 0.7, pSpirals);
      for (let i = 0; i < ringCount; i++) {
        const angle = (i / ringCount) * Math.PI + time * 0.055 * (i % 2 === 0 ? 1 : -0.7);
        ctx.save();
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx * (0.9 + 0.1 * Math.sin(i * 1.9 + time * 0.3)), ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      // Anchor square on bottom of orbital ring
      drawSquareMark(ocx + rx * 0.12, ocy + rx * 0.72, 22, pal.marks, smoothstep(0.2, 0.7, pSpirals));
    }

    // 7. Lower-right acid-lime stipple field
    if (pSpirals > 0.02 && SHEET_H - splitY > 120) {
      const stippleReveal = smoothstep(0, 0.75, pSpirals);
      const panelW = SHEET_W - plotLeft;
      const panelH = SHEET_H - splitY;

      ctx.save();
      ctx.beginPath();
      ctx.rect(plotLeft, splitY, panelW, panelH);
      ctx.clip();
      ctx.fillStyle = pal.spiralPaper;
      ctx.globalAlpha = stippleReveal;
      ctx.fillRect(plotLeft, splitY, panelW, panelH);

      ctx.fillStyle = pal.marks;
      ctx.globalAlpha = 0.84 * stippleReveal;
      for (const d of seeds.stipple) {
        // Organic swirling filament distortion
        const wx = Math.sin(d.v * 9.5 + time * 0.28 + d.phase * 0.2) * 0.045;
        const wy = Math.cos(d.u * 8.2 - time * 0.24 + d.phase * 0.2) * 0.055;
        const x = plotLeft + ((d.u + wx + 1) % 1) * panelW;
        const y = splitY + ((d.v + wy + 1) % 1) * panelH;
        ctx.beginPath();
        ctx.arc(x, y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 8. Architectural divider rules & corner registration squares
    const ruleReveal = smoothstep(0, 1, pAxes);
    ctx.save();
    ctx.strokeStyle = pal.marks;
    ctx.lineWidth = 3.2;
    ctx.globalAlpha = 0.7 * ruleReveal;
    const vLines = [sprayRight, sprayRight + 32, leftBandRight, rightBandLeft, sineLeft - 36, sineLeft, sineRight, plotLeft];
    for (const vx of vLines) {
      ctx.beginPath();
      ctx.moveTo(vx, 0);
      ctx.lineTo(vx, SHEET_H * ruleReveal);
      ctx.stroke();
    }
    // Horizontal cross-axis at midY & splitY
    ctx.beginPath();
    ctx.moveTo(sprayRight, midY);
    ctx.lineTo(leftBandRight, midY);
    ctx.moveTo(rightBandLeft, midY);
    ctx.lineTo(sineLeft - 36, midY);
    ctx.moveTo(plotLeft, splitY);
    ctx.lineTo(SHEET_W, splitY);
    ctx.stroke();
    ctx.restore();

    // Registration squares at structural intersections
    const markScale = smoothstep(0, 0.4, pAxes);
    const marks = [
      [sprayRight, midY],
      [leftBandRight, 180],
      [leftBandRight, midY],
      [rightBandLeft, midY],
      [plotLeft, 180],
      [plotLeft, splitY - 120],
      [plotLeft, splitY],
    ];
    for (const [mx, my] of marks) {
      drawSquareMark(mx, my, 22, pal.marks, markScale);
    }

    ctx.restore();

    // Sync interactive HTML handle buttons to exact CSS pixel positions
    currentMarks = {
      source: [emitterX, emitterY],
      left: [leftBandRight, midY],
      right: [rightBandLeft, midY],
      split: [plotLeft, splitY],
    };
    handleEls.forEach((el, k) => {
      const pt = currentMarks[k];
      if (!pt) return;
      el.style.left = `${(pt[0] / SHEET_W) * 100}%`;
      el.style.top = `${(pt[1] / SHEET_H) * 100}%`;
    });

    return anyReturning;
  }

  function tick(ts) {
    rafId = 0;
    const nowSec = ts / 1000;
    const dt = lastFrame ? Math.min((ts - lastFrame) / 1000, 0.1) : 0;
    lastFrame = ts;
    if (!paused) time += dt;
    const returning = renderFrame(nowSec);
    if (visible && (!paused || returning || handleState.active)) {
      rafId = requestAnimationFrame(tick);
    } else {
      lastFrame = 0;
    }
  }

  function schedule() {
    if (!rafId && visible) {
      rafId = requestAnimationFrame(tick);
    }
  }

  const ro = new ResizeObserver(([entry]) => {
    width = entry.contentRect.width;
    height = entry.contentRect.height;
    renderFrame(performance.now() / 1000);
    schedule();
  });
  ro.observe(container);

  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
      else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
        lastFrame = 0;
      }
    },
    { threshold: 0.01 },
  );
  io.observe(container);

  // Re-render immediately when theme attribute or system color scheme changes
  const root = container.closest(".vg-page") || document.documentElement;
  const mo = new MutationObserver(() => renderFrame(performance.now() / 1000));
  mo.observe(root, { attributes: true, attributeFilter: ["data-theme", "data-fidelity"] });
  const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
  mq?.addEventListener("change", () => renderFrame(performance.now() / 1000), sig);

  renderFrame(performance.now() / 1000);
  if (!paused) schedule();

  return {
    seek(seconds) {
      time = Math.max(0, Number(seconds) || 0);
      renderFrame(performance.now() / 1000);
    },
    setPaused(next) {
      paused = Boolean(next);
      lastFrame = 0;
      updateToggleUI();
      if (!paused) schedule();
      else renderFrame(performance.now() / 1000);
    },
    dispose() {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      ac.abort();
    },
  };
}
