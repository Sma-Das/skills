import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import engine from './engine.js';

const { FPS, W, T, frameAt, projection, project, cubeField, strands, strandY, makeClock } = engine;
const near = (actual, expected, epsilon = 1e-6) =>
  assert.ok(Math.abs(actual - expected) < epsilon, `${actual} should be near ${expected}`);

test('the same corners contract, open and follow the focus tile', () => {
  assert.equal(frameAt(60), null);
  assert.equal(frameAt(96).x0, 68);
  near(frameAt(174).x0, 151.25);
  assert.equal(frameAt(188).x0, 290);
  assert.equal(T.grid(270), 741);
  assert.equal(frameAt(282).x0, 29);
  const box = frameAt(425);
  near((box.x0 + box.x1) / 2, T.tileX(425));
  near((box.y0 + box.y1) / 2, T.tileY(425));
  near(T.pitch(425) * 10, 358);
  assert.deepEqual(frameAt(506), frameAt(282));
  assert.deepEqual(frameAt(1014), frameAt(282));
});

test('the cube projects parallel rows with two measured slopes and a vertical axis', () => {
  const p = projection(540);
  near(p.x[1] / p.x[0], .47, .01);
  near(p.z[1] / p.z[0], -.67, .01);
  near(p.y[0], 0);
  const a = project(p, 1, 2, -1), b = project(p, 2, 2, -1);
  near(b[0] - a[0], p.x[0]);
  near(b[1] - a[1], p.x[1]);
  assert.deepEqual(projection(528), projection(591));
  near(projection(600).z[0], 0);
  near(projection(600).z[1], 0);
  assert.ok(projection(604).z[0] > 0 && p.z[0] < 0);
  near(projection(610).x[0], 0);
});

test('the turning shelves expose gaps, a dim backing, and illuminated cells', () => {
  const raster = f => cubeField(f, W / 132, 0, 0, 132, 75);
  for (const f of [505, 540, 600, 604, 610]) {
    const grid = raster(f);
    assert.ok(grid.every(Number.isFinite));
    assert.ok(grid.includes(0));
    assert.ok(grid.some(x => x < 0));
    assert.ok(grid.some(x => x > .2));
  }
  assert.notDeepEqual(raster(540), raster(570));
});

test('a rider and the bend beneath it travel together at every speed', () => {
  assert.deepEqual([...new Set(strands.map(s => s.speed))].sort(), [18, 22, 32, 46]);
  for (const s of strands) {
    for (const f of [616, 642, 711, 779]) {
      const x = 437, y = strandY(s, x, f);
      near(strandY(s, x + s.speed, f + 1) - y, -.424 * s.speed);
      assert.ok(Math.abs(y - s.base + .424 * x) <= 9);
    }
  }
  assert.equal(T.bars(621), 0);
  assert.equal(T.bars(631), 1);
  assert.equal(T.bars(790), 0);
  assert.equal(T.iris(801), 641);
  assert.ok(T.iris(806) > Math.hypot(960, 540));
});

test('the edit clock can trim, hold and reverse while output times increase', () => {
  const clock = makeClock([[0, 540], [2, 600], [3, 600], [4, 570]]);
  assert.equal(clock(-1), 540);
  assert.equal(clock(.5), 555);
  assert.equal(clock(2.8), 600);
  assert.equal(clock(3.5), 585);
  assert.equal(clock(5), 570);
  for (const keys of [[], [[1, 0], [2, 1]], [[0, 0], [0, 2]], [[0, 0], [1, 1081]]]) {
    assert.throws(() => makeClock(keys));
  }
});

// Record drawing calls with the styles they use. A cold layout cache may set
// the font once more for measurement before any text is drawn.
test('a direct seek redraws the same frame after a jump and respects custom copy', async t => {
  let commands, words;
  const record = (...fields) => commands.update(JSON.stringify(fields));
  const ctx = new Proxy({
    measureText: str => ({ width: str.length * 40 }),
    fillRect(...args) { record('fillRect', this.fillStyle, this.globalAlpha, ...args); },
    stroke() { record('stroke', this.strokeStyle, this.lineWidth); },
    fill() { record('fill', this.fillStyle); },
    fillText(str, ...args) { words.push(str); record('fillText', this.fillStyle, this.font, this.letterSpacing, str, ...args); },
    drawImage(img, ...args) { record('drawImage', img.getContext().fillStyle, this.globalAlpha, ...args); },
  }, {
    get: (obj, key) => obj[key] ?? ((...args) => record(key, ...args)),
  });
  const canvas = { getContext: () => ctx };
  const previous = globalThis.document;
  globalThis.document = {
    fonts: { load: async () => {}, ready: Promise.resolve() },
    createElement() {
      const atlas = { fillRect() {} };
      return { getContext: () => atlas };
    },
  };
  t.after(() => {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  });
  const seek = f => {
    commands = createHash('sha256');
    words = [];
    engine.renderAt(f / FPS);
    return commands.digest('hex');
  };
  assert.equal(await engine.init(canvas, { product: 'Sample' }), 36);
  seek(30);
  assert.deepEqual(words, ['Sample']);
  seek(128);
  assert.equal(words[0], 'Sample is');
  const first = seek(604);
  assert.notEqual(seek(669), first);
  seek(96);
  assert.equal(seek(604), first);
  assert.equal(await engine.init(canvas, { text: [], timeline: [[0, 540], [2, 600]] }), 2);
  seek(12);
  assert.deepEqual(words, []);
});
