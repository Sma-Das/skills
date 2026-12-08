import assert from "node:assert/strict";
import test from "node:test";
import { ORBIT, arrival, cubicBezier, figureEight, position, pulseDelay, ribbonLayers, ring, stadium, taper } from "./orbit.js";

const numbers = d => d.match(/-?\d+(\.\d+)?/g).map(Number);
const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} vs ${b}`);

test("figureEight reproduces the source track", () => {
  // The hero path as shipped (rings drawn with ry 133.7; ours are circular).
  const source = "M 0.5 134.5 A 133.3 133.7 0 0 1 246.8 63.6 C 275.4 109.4 276.6 159.6 305.2 205.4 A 133.3 133.7 0 0 0 551.5 134.5 A 133.3 133.7 0 0 0 305.2 63.6 C 276.6 109.4 275.4 159.6 246.8 205.4 A 133.3 133.7 0 0 1 0.5 134.5 Z";
  const ours = figureEight().d;
  const a = numbers(ours), b = numbers(source);
  assert.equal(a.length, b.length);
  // Compare every coordinate; radii differ only in ry.
  a.forEach((v, i) => close(v, b[i], 0.45, `coordinate ${i}`));
});

test("the glow track matches the source's inner track", () => {
  const source = "M 17.8 134.5 A 116 116 0 0 1 232.2 73.0 C 257.0 112.8 295.0 156.2 319.8 196.0 A 116 116 0 0 0 534.2 134.5 A 116 116 0 0 0 319.8 73.0 C 295.0 112.8 257.0 156.2 232.2 196.0 A 116 116 0 0 1 17.8 134.5 Z";
  const ours = figureEight({ r: 116 }).d;
  numbers(ours).forEach((v, i) => close(v, numbers(source)[i], 0.45, `coordinate ${i}`));
});

test("other tracks are closed and start on the left", () => {
  for (const t of [ring(), stadium(), figureEight({ r: 80, cx1: 81, cx2: 260, cy: 81 })]) {
    assert.match(t.d, /^M /);
    assert.match(t.d, /Z$/);
    assert.ok(t.box.width > 0 && t.box.height > 0);
    const [x, y] = numbers(t.d);
    close(x, t.points.left[0], 0.01, "starts at the left point");
    close(y, t.points.left[1], 0.01, "starts at the left point");
  }
});

test("cubicBezier and its inverse agree", () => {
  const ease = cubicBezier(...ORBIT.easing);
  for (let i = 0; i <= 20; i++) {
    const x = i / 20;
    close(ease.inverse(ease(x)), x, 1e-6, `round trip at ${x}`);
  }
  // The orbit curve is slow at both ends of each half: about a third of the
  // speed it has through the middle.
  const slope = (a, b) => (ease(b) - ease(a)) / (b - a);
  assert.ok(ease(0.1) < 0.1 && ease(0.9) > 0.9);
  close(slope(0.49, 0.51) / slope(0, 0.02), 3.3, 0.3, "middle speed over end speed");
});

test("arrival and position are inverses around the lap", () => {
  for (let i = 0; i < 40; i++) {
    const p = i / 40;
    close(position(arrival(p)), p, 1e-6, `track position ${p}`);
  }
  assert.equal(arrival(0), 0);
  close(arrival(0.5), 0.5, 1e-9, "the far end is reached at half time");
  close(arrival(0.25), 0.25, 1e-6, "the crossing is reached at a quarter");
});

test("pulse delays match the source's far checkpoints", () => {
  close(pulseDelay(0), 0, 1e-6, "left");
  close(pulseDelay(0.5), -1550, 1e-6, "right");
  // The inner checkpoints sit just past each crossing; the source fires them
  // at 0.88s and 2.43s into the lap.
  close(3100 + pulseDelay(0.27), 880, 80, "inner right");
  close(3100 + pulseDelay(0.77), 2430, 80, "inner left");
});

test("taper composites to the intended falloff", () => {
  const recipe = { headWidth: 2.5, tailWidth: 0.35, headOpacity: 0.96, power: 2.35 };
  const lengths = Array.from({ length: 26 }, (_, i) => i + 1);
  const layers = taper({ lengths, ...recipe });
  assert.equal(layers.length, 26);
  // Drawn tail first: the longest, thinnest layer comes first.
  assert.equal(layers[0].length, 26);
  assert.equal(layers[0].width, 0.35);
  assert.equal(layers.at(-1).length, 1);
  assert.equal(layers.at(-1).width, 2.5);
  // Stacking every layer that covers a point gives headOpacity * (1 - .92d)^power.
  let shown = 0;
  layers.forEach((layer, k) => {
    shown = shown + layer.opacity * (1 - shown);
    const d = (layers.length - 1 - k) / (layers.length - 1);
    close(shown, recipe.headOpacity * (1 - d * 0.92) ** recipe.power, 0.01, `layer ${k}`);
  });
});

test("ribbon layers follow the source split", () => {
  const full = ribbonLayers();
  assert.equal(full.arc.length, 26);
  assert.equal(full.bloom.length, 13);
  assert.deepEqual(full.bloom.map(l => l.step).sort((a, b) => a - b), [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25]);
  const lite = ribbonLayers(26, true);
  assert.equal(lite.arc.length, 13);
  assert.deepEqual(lite.bloom.map(l => l.step).sort((a, b) => a - b), [1, 5, 9, 13, 17, 21, 25]);
});

test("named figure-eight checkpoints fire on the source's schedule", () => {
  const { at } = figureEight();
  close(pulseDelay(at.left), 0, 1e-6, "left");
  close(pulseDelay(at.innerRight), -2220, 1, "inner right");
  close(pulseDelay(at.right), -1550, 1e-6, "right");
  close(pulseDelay(at.innerLeft), -670, 1, "inner left");
});
