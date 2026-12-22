import assert from 'node:assert/strict';
import test from 'node:test';
import Film from './film.js';
import board from './board.js';

const { compile, lint, level, circleAt, carryOffset, flashAlpha, CARRY_IN, CARRY_OUT } = Film;
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} should be near ${b}`);
const shot = (extra = {}) => ({ dur: 2.4, rule: '01', text: 'One two', ...extra });
const rules = notes => notes.map(n => n.rule);

test('the Tern board passes every taste check', () => {
  assert.deepEqual(lint(compile(board)), []);
});

test('shots run back to back and every cut lands on the beat', () => {
  const film = compile(board);
  near(film.duration, board.shots.reduce((a, s) => a + s.dur, 0));
  for (const s of film.shots.slice(1)) near(Math.min(...film.beats.map(b => Math.abs(b - s.t0))), 0, 1e-3);
  assert.ok(film.moves.includes('J') && film.moves.at(-1) === 'J');
});

test('a J-cut starts its sound inside the previous shot', () => {
  const film = compile(board);
  const talk = film.shots.find(s => s.id === 'talk');
  const lead = film.sfx.find(e => e.shot === talk.i);
  near(lead.at, talk.t0 - 0.6);
  assert.ok(lead.at < talk.t0);
});

test('the silence before the reveal mutes the pulse, the pad and the effects', () => {
  const film = compile(board);
  const reveal = film.shots.find(s => s.id === 'reveal');
  for (let t = reveal.t0 - 0.8; t < reveal.t0; t += 0.05) assert.equal(level(film, t), 0);
  assert.ok(level(film, reveal.t0 + 0.02) > 0.5);
  assert.ok(!film.pulse.some(e => e.at >= reveal.t0 - 0.8 && e.at < reveal.t0));
});

test('a match cut keeps the circle in place', () => {
  const film = compile(board);
  const [a, b] = film.shots;
  assert.deepEqual(circleAt(a, a.dur), circleAt(b, 0));
  const moved = compile({ shots: [shot({ circle: { x: 800, y: 330, r: 160 } }), shot({ join: 'match', circle: { x: 500, y: 330, r: 160 } })] });
  assert.ok(rules(lint(moved)).includes('07'));
  const bare = compile({ shots: [shot(), shot({ join: 'match' })] });
  assert.ok(rules(lint(bare)).includes('07'));
});

test('a carried cut leaves and arrives at the same speed, then settles', () => {
  const film = compile(board);
  const carry = film.shots.find(s => s.id === 'carry'), before = film.shots[carry.i - 1];
  const h = 1e-4, v = carry.speed;
  near((carryOffset(film, before, before.dur - h) - carryOffset(film, before, before.dur - 2 * h)) / h, -v, 1);
  near((carryOffset(film, carry, 2 * h) - carryOffset(film, carry, h)) / h, -v, 5);
  assert.equal(carryOffset(film, carry, CARRY_IN), 0);
  assert.equal(carryOffset(film, before, before.dur - CARRY_OUT - 0.01), 0);
});

test('a flash never goes fully white unless asked, and the lint flags it when it does', () => {
  const film = compile({ shots: [shot(), shot({ join: 'flash' }), shot({ dur: 3 })] });
  assert.ok(flashAlpha(film, film.shots[1], 0) < 0.95);
  assert.ok(flashAlpha(film, film.shots[0], film.shots[0].dur - 0.01) > 0);
  const white = compile({ shots: [shot(), shot({ join: 'flash', flash: 1 }), shot({ dur: 3 })] });
  assert.ok(rules(lint(white)).includes('09'));
});

test('the lint catches lines that fly past, crowded accents, short holds and stray silence', () => {
  const film = compile({
    music: { bpm: 100 },
    shots: [
      shot({ text: 'This line has far too many words to read in one second', dur: 1.2 }),
      shot({ text: 'Two *accent* *words*', dur: 2.4 }),
      shot({ quiet: 2, dur: 2.4 }),
      shot({ dur: 1.3 }),
      shot({ dur: 1.2, text: 'End' }),
    ],
  });
  const found = rules(lint(film));
  for (const r of ['08', '11', '13', '02', '22']) assert.ok(found.includes(r), `missing ${r} in ${found}`);
});

test('a word-by-word build counts its build time as reading time', () => {
  const ok = compile({ shots: [shot({ text: 'one two three four five', build: 'words', per: 0.3, dur: 2.0 }), shot({ dur: 3 })] });
  assert.deepEqual(lint(ok), []);
  const rushed = compile({ shots: [shot({ text: 'one two three four five', build: 'words', per: 0.3, dur: 1.6 }), shot({ dur: 3 })] });
  assert.ok(rules(lint(rushed)).includes('08'));
});

test('an even pace and a pile of effects are both flagged', () => {
  const even = compile({ shots: Array.from({ length: 7 }, () => shot()) });
  assert.ok(rules(lint(even)).includes('03'));
  const busy = compile({ shots: [shot({ sfx: [0, 0.1, 0.2, 0.3].map(at => ({ at, type: 'click' })) }), shot({ dur: 3 })] });
  assert.ok(rules(lint(busy)).includes('12'));
});

test('every rule the board cites exists in the catalog', () => {
  for (const s of board.shots) assert.ok(Film.MOVES[s.rule], `${s.id} cites ${s.rule}`);
  assert.equal(Object.keys(Film.MOVES).filter(k => k !== 'J').length, 22);
});
