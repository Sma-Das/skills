/**
 * Voyager Generative Section Dividers — 4 scientific Canvas 2D bands
 *
 * Variants:
 *   - "helix"    : drifting hollow squares along a counter-phased double-helix sine stream
 *   - "waveform" : three Gaussian-modulated oscillating telemetry traces
 *   - "flow"     : swirling cyan-to-lime fluid contour ribbons with streamlines & rotated squares
 *   - "vortex"   : 80 radial spiral arms of dotted particles orbiting an off-center eye
 *
 * Formulas adapted directly from the Voyager DividerSurface equations.
 */

function smooth(x) {
  const b = Math.max(0, Math.min(1, x));
  return b * b * (3 - 2 * b);
}

/** Warp point (a, b) through alternating vortex eddies (used by "flow") */
export function flowWarp(a, b, phase = 0) {
  let y = b + 24 * Math.sin((a + phase * 38) / 108) + 9 * Math.cos((a - phase * 18) / 49 + b / 80);
  const cell = Math.round((a - 54) / 286);
  const cx = 286 * cell + 54;
  const cy = 52 * Math.sin(1.92 * cell + phase * 0.25);
  const dx = (a - cx) / 143;
  const dy = (y - cy) / 94;
  const spin = (cell % 2 ? -3.1 : 4.1) * Math.max(0, 1 - dx * dx - dy * dy) ** 3;
  const cs = Math.cos(spin);
  const sn = Math.sin(spin);
  return [cx + 143 * (dx * cs - dy * sn), cy + 94 * (dx * sn + dy * cs)];
}

/** Three-trace Gaussian-modulated telemetry oscillator (used by "waveform") */
export function sampleWaveform(x, traceIndex, phase = 0) {
  const a = x + phase * 52;
  const gauss = (center, sigma) => Math.exp(-(((a - center) / sigma) ** 2));
  const env1 = traceIndex === 1 ? 1 - smooth((a - 1125) / 125) : 0;
  const k = 0.0314 * a;
  const base =
    (1 - env1) * (4 * Math.sin(k + traceIndex) + 2.7 * Math.cos(0.054 * a + traceIndex)) -
    14 * env1 * Math.cos(k);
  const carrier = (3 + 2 * Math.sin(0.021 * a + traceIndex)) * (traceIndex === 0 ? 0.6 : 1 - env1);
  const burstMid = traceIndex === 2 ? gauss(930, 156) : 0;
  const burst =
    traceIndex === 2
      ? 28 * gauss(333, 127) + 39 * burstMid + 16 * gauss(1304, 66) + 32 * gauss(1610, 115)
      : traceIndex === 1
        ? 32 * gauss(1465, 145)
        : 0;
  const freq =
    (0.185 + 0.01 * traceIndex) * a +
    (0.38 + 0.32 * traceIndex) * Math.sin(0.034 * a) +
    0.33 * Math.sin(0.053 * a);
  return base + (-6 * burstMid - base) * smooth(burst / 23) + Math.max(burst, carrier) * Math.sin(freq);
}

function drawHelix(ctx, w, h, color, t) {
  const scale = h / 336;
  const span = w / scale + 40;
  const count = Math.ceil(span / 8);
  const fadeEdge = 100 / 1450;

  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.lineJoin = "round";

  for (let i = 0; i < count; i++) {
    const seed = ((i + count + 1.2 * Math.sin(i * i * 12.987)) % count) / count;
    const jitter = (i * i * 0.618034) % 1;
    const drift = (seed + t * 0.014 * (1 + (i % 2))) % 1;
    const xUnits = -20 + span * drift * (0.52 + 0.48 * drift * drift);
    const wave = Math.sin(0.01 * xUnits - t * 0.65) * (i % 2 ? 1 : -1);
    const px = xUnits * scale;
    const py = (172 + 108 * wave + (jitter - 0.5) * 19) * scale;
    const r = Math.max(2.2, 7.3 * scale - 0.5);
    const alpha = 0.89 * smooth((w - px) / (w * fadeEdge)) * smooth(px / 32);
    if (alpha <= 0.01) continue;
    ctx.globalAlpha = alpha;
    ctx.strokeRect(px - r, py - r, r * 2, r * 2);
  }
}

function drawWaveform(ctx, w, h, color, t) {
  const span = Math.max(850, Math.min(1900, (300 * w) / h));
  const start = Math.max(0, 1465 - 0.8 * span);
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.92;
  ctx.lineWidth = Math.max(1.25, 2.4 * Math.sqrt((w * h) / (300 * span)));
  ctx.lineJoin = "round";

  const baselines = [48, 134, 224];
  baselines.forEach((baseY, idx) => {
    ctx.beginPath();
    for (let x = 0; x <= Math.ceil(w); x += 1.5) {
      const y = baseY + sampleWaveform(start + (x / w) * span, idx, t * 0.45);
      const py = (y * h) / 300;
      x === 0 ? ctx.moveTo(x, py) : ctx.lineTo(x, py);
    }
    ctx.stroke();
  });
}

function drawFlow(ctx, w, h, styles, t) {
  const paper = styles.getPropertyValue("--vg-paper").trim() || "#fdfdfd";
  const cyan = styles.getPropertyValue("--vg-cyan").trim() || "#a7f1fb";
  const lime = styles.getPropertyValue("--vg-lime").trim() || "#bbfc78";
  const ink = styles.color || "#07675f";

  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.lineJoin = "round";
  const halfW = Math.ceil(w / 2) + 120;

  // Dotted field
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = ink;
  ctx.beginPath();
  for (let row = -112; row <= 112; row += 14) {
    for (let x = -halfW; x <= halfW; x += 9) {
      const [wx, wy] = flowWarp(x, row, t * 0.25);
      ctx.moveTo(wx + 0.9, wy);
      ctx.arc(wx, wy, 0.9, 0, Math.PI * 2);
    }
  }
  ctx.fill();

  // Four contour ribbons
  for (const bandY of [-56, -24, 28, 56]) {
    const path = new Path2D();
    const bottom = [];
    for (let x = -halfW; x <= halfW; x += 4) {
      const f = x + 8.1 * bandY;
      const g = Math.max(
        0,
        (Math.abs(bandY) > 42 ? -2.5 : 6.4) +
          5.2 * Math.cos(f / 65) +
          4.2 * Math.sin(f / 23) +
          2.2 * Math.sin(f / 9),
      );
      if (!g && !bottom.length) continue;
      const shift = 2 * Math.sin(f / 5.2);
      const [ux, uy] = flowWarp(x, bandY + shift + g, t * 0.25);
      bottom.length ? path.lineTo(ux, uy) : path.moveTo(ux, uy);
      bottom.push(flowWarp(x, bandY + shift - g, t * 0.25));
      if (!g || x + 4 > halfW) {
        for (let i = bottom.length - 1; i >= 0; i--) path.lineTo(bottom[i][0], bottom[i][1]);
        bottom.length = 0;
        path.closePath();
      }
    }

    ctx.globalAlpha = 1;
    ctx.strokeStyle = ctx.fillStyle = paper;
    ctx.lineWidth = 4;
    ctx.stroke(path);
    ctx.fill(path);

    const grad = ctx.createLinearGradient(-460, bandY, 460, 0);
    grad.addColorStop(0, cyan);
    grad.addColorStop(bandY < 0 ? 0.32 : 0.2, lime);
    grad.addColorStop(0.55, cyan);
    grad.addColorStop(bandY < 0 ? 0.85 : 0.72, lime);
    grad.addColorStop(1, cyan);
    ctx.globalAlpha = 0.68;
    ctx.fillStyle = grad;
    ctx.fill(path);

    ctx.strokeStyle = ink;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.82;
    ctx.stroke(path);
  }

  // Rotated hollow squares anchored on the flow
  for (const [sx, sy, rot] of [
    [-w * 0.32, 20, -0.33],
    [w * 0.05, -6, 0.46],
    [w * 0.22, 18, -0.29],
  ]) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(rot + Math.sin(t * 0.4 + sx) * 0.06);
    ctx.fillStyle = paper;
    ctx.globalAlpha = 1;
    ctx.fillRect(-7, -7, 14, 14);
    ctx.strokeStyle = ink;
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-4.2, -4.2, 8.4, 8.4);
    ctx.restore();
  }
  ctx.restore();
}

function drawVortex(ctx, w, h, color, t) {
  ctx.fillStyle = color;
  const cx = 0.61 * w;
  const cy = 0.55 * h;
  const maxR = Math.hypot(w, h) * 0.7;

  for (let arm = 0; arm < 80; arm++) {
    const base = (Math.PI * 2 * arm) / 80 + t * 0.045;
    for (let r = 8 + ((0.618 * arm) % 1) * 3; r < maxR; r += 3.2 + (5.2 * r) / (r + 55)) {
      const angle = base + 1.55 / (1 + (r / 104) ** 1.55);
      const px = cx + r * Math.cos(angle);
      const py = cy + r * Math.sin(angle) * 0.74;
      if (px < -4 || px > w + 4 || py < -4 || py > h + 4) continue;
      const dotR = 0.5 + (0.65 * r) / (r + 80);
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.arc(px, py, dotR, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/**
 * Mount a generative divider canvas on an element with `data-vg-divider="helix|waveform|flow|vortex"`.
 */
export function mountDivider(el) {
  const canvas = el.querySelector("canvas");
  if (!canvas) return { dispose() {} };
  const ctx = canvas.getContext("2d");
  if (!ctx) return { dispose() {} };

  const variant = el.dataset.vgDivider || "helix";
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  let visible = false;
  let rafId = 0;
  let last = 0;
  let t = 0;
  let w = 0;
  let h = 0;

  function render() {
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.max(1, Math.round(w * dpr));
    const ph = Math.max(1, Math.round(h * dpr));
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    const styles = getComputedStyle(el);
    ctx.save();
    ctx.setTransform(pw / w, 0, 0, ph / h, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (variant === "waveform") drawWaveform(ctx, w, h, styles.color, t);
    else if (variant === "flow") drawFlow(ctx, w, h, styles, t);
    else if (variant === "vortex") drawVortex(ctx, w, h, styles.color, t);
    else drawHelix(ctx, w, h, styles.color, t);
    ctx.restore();
  }

  function tick(ts) {
    rafId = 0;
    const dt = last ? Math.min((ts - last) / 1000, 0.1) : 0;
    last = ts;
    t += dt;
    render();
    if (visible && !reducedMotion) rafId = requestAnimationFrame(tick);
    else last = 0;
  }

  function kick() {
    if (!rafId && visible && !reducedMotion) rafId = requestAnimationFrame(tick);
  }

  const ro = new ResizeObserver(([entry]) => {
    w = entry.contentRect.width;
    h = entry.contentRect.height;
    render();
    kick();
  });
  ro.observe(el);

  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        render();
        kick();
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
        last = 0;
      }
    },
    { rootMargin: "240px 0px" },
  );
  io.observe(el);

  const root = el.closest(".vg-page") || document.documentElement;
  const mo = new MutationObserver(() => render());
  mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
  const onMq = () => render();
  mq?.addEventListener("change", onMq);

  return {
    dispose() {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      mq?.removeEventListener("change", onMq);
    },
  };
}
