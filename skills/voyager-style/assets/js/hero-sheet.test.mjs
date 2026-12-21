import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  INTRO_PHASES,
  KEYFRAMES,
  PALETTES,
  SHEET_H,
  SHEET_W,
  introProgress,
  quintic,
  releaseSpring,
  samplePanels,
  smoothstep,
} from "./hero-sheet.js";
import { flowWarp, sampleWaveform } from "./dividers.js";
import { plateSmooth, staggerWave } from "./plates.js";

describe("voyager-style hero-sheet math", () => {
  it("quintic smoothstep has zero endpoints and symmetric midpoint", () => {
    assert.equal(quintic(-1), 0);
    assert.equal(quintic(0), 0);
    assert.equal(quintic(0.5), 0.5);
    assert.equal(quintic(1), 1);
    assert.equal(quintic(2), 1);
    assert.ok(Math.abs(quintic(0.25) + quintic(0.75) - 1) < 1e-12);
  });

  it("smoothstep clamps outside edges", () => {
    assert.equal(smoothstep(10, 20, 5), 0);
    assert.equal(smoothstep(10, 20, 15), 0.5);
    assert.equal(smoothstep(10, 20, 25), 1);
  });

  it("releaseSpring decays smoothly from 1 to 0 over 1.25s", () => {
    assert.equal(releaseSpring(0), 1);
    assert.equal(releaseSpring(1.25), 0);
    assert.equal(releaseSpring(2.0), 0);
    const mid = releaseSpring(0.625);
    assert.ok(mid > 0.2 && mid < 0.35, `expected mid-decay around 0.25, got ${mid}`);
  });

  it("follows the exact 5-phase intro choreography schedule (0 to 7s)", () => {
    assert.equal(INTRO_PHASES.length, 5);
    assert.equal(INTRO_PHASES[0].start, 0);
    assert.equal(INTRO_PHASES[4].end, 7);
    assert.equal(introProgress(0, 0), 0);
    assert.equal(introProgress(0, 1.35), 1);
    assert.equal(introProgress(4, 3.7), 0);
    assert.equal(introProgress(4, 7.0), 1);
    // Overlapping choreography: grid starts before axes finish
    assert.ok(introProgress(1, 1.0) > 0 && introProgress(0, 1.0) < 1);
  });

  it("cycles 5 keyframes over 25s while keeping panel dividers strictly ordered", () => {
    assert.equal(KEYFRAMES.length, 5);
    for (let t = 0; t <= 25; t += 0.5) {
      const p = samplePanels(t);
      assert.equal(p.length, 8);
      // sprayRight < leftBandRight < rightBandLeft < plotLeft < SHEET_W
      assert.ok(p[0] > 0 && p[0] < p[1], `sprayRight < leftBandRight at t=${t}`);
      assert.ok(p[1] < p[2], `leftBandRight < rightBandLeft at t=${t}`);
      assert.ok(p[2] < p[3] && p[3] < SHEET_W, `rightBandLeft < plotLeft < SHEET_W at t=${t}`);
      assert.ok(p[5] > 0 && p[5] < SHEET_H, `midY within sheet height at t=${t}`);
      assert.ok(p[6] > 0 && p[6] < SHEET_H, `splitY within sheet height at t=${t}`);
    }
    // Exact wrap at t = 25s matches t = 0s
    assert.deepEqual(samplePanels(0), samplePanels(25));
  });

  it("ships complete light and dark print palettes", () => {
    for (const mode of ["light", "dark"]) {
      for (const key of ["paper", "band", "spiralPaper", "marks", "flow1", "flow2", "flow3", "edge1", "edge2", "edge3"]) {
        assert.match(PALETTES[mode][key], /^#[0-9a-f]{6}$/i, `${mode}.${key} should be a 6-digit hex color`);
      }
    }
  });
});

describe("voyager-style divider math", () => {
  it("flowWarp produces finite warped coordinates", () => {
    for (const x of [-400, 0, 54, 340]) {
      const [wx, wy] = flowWarp(x, 0, 1.2);
      assert.ok(Number.isFinite(wx) && Number.isFinite(wy));
    }
  });

  it("sampleWaveform produces bounded oscillations across all 3 traces", () => {
    for (let trace = 0; trace < 3; trace++) {
      for (let x = 200; x <= 1700; x += 150) {
        const y = sampleWaveform(x, trace, 0.5);
        assert.ok(Number.isFinite(y) && Math.abs(y) < 120, `trace ${trace} at x=${x}: ${y}`);
      }
    }
  });
});

describe("voyager-style hover plate math", () => {
  it("plateSmooth clamps cleanly at 0 and 1 with symmetric midpoint", () => {
    assert.equal(plateSmooth(-0.5), 0);
    assert.equal(plateSmooth(0), 0);
    assert.equal(plateSmooth(0.5), 0.5);
    assert.equal(plateSmooth(1), 1);
    assert.equal(plateSmooth(1.5), 1);
  });

  it("staggerWave propagates monotonically left to right across items", () => {
    const t = 0.5;
    const early = staggerWave(t, 0);
    const mid = staggerWave(t, 12);
    const late = staggerWave(t, 26);
    assert.equal(early, 1);
    assert.ok(mid > 0 && mid < 1, `expected mid-wave between 0 and 1, got ${mid}`);
    assert.equal(late, 0);
    assert.equal(staggerWave(1, 26), 1);
  });
});
