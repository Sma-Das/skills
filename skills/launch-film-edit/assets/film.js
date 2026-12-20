// Launch film engine. An edit is a list of shots; renderAt(t) draws one frame
// as a pure function of t, and the same shot list schedules the sound.
(function (root) {
  'use strict';

  const PW = 1600, PH = 900;                 // picture design space, 16:9
  const HUD = { w: 1080, h: 1350, pic: 608 }; // 4:5 breakdown layout
  const FPS = 30;
  const CARRY_OUT = 0.25, CARRY_IN = 0.5, FLASH_IN = 0.18, FLASH_OUT = 0.08;

  // The 22 references from the thread, plus the J-cut the film uses unnumbered.
  const MOVES = {
    '01': { name: 'Pacing', rule: 'Skip repeated steps. Keep the same object in view.', source: 'Andrew', title: 'The Power of Simple Editing', at: '00:43' },
    '02': { name: 'Beat sync', rule: 'Cut in early so the action hits the beat.', source: 'Tim Runia', title: 'Five Editing Secrets for Storytelling', at: '08:49' },
    '03': { name: 'Punchline', rule: 'Hold a steady pace, then break it.', source: 'Sleepy Charlie', title: 'How to Edit Like a God', at: '02:17' },
    '04': { name: 'Pauses', rule: 'Cut the pause. Put it back if the line changes.', source: 'Tommy DeWitt', title: 'How I Know When to Cut', at: '08:40' },
    '05': { name: 'Product demos', rule: 'Show the click, then the result.', source: 'Y Combinator', title: 'How to Make Launch Videos', at: '33:21' },
    '06': { name: 'Camera moves', rule: 'Let a sound cue trigger the camera move.', source: 'Herman Huang', title: 'Why Your Video Transitions Fail', at: '01:05' },
    '07': { name: 'Match cuts', rule: 'Keep the main shape in the same place across the cut.', source: 'Karl Shakur', title: 'The Perfect Match Cut Transition', at: '03:04' },
    '08': { name: 'Speed ramps', rule: 'Match speed across the cut, then slow down to read.', source: 'HOBO Ae', title: 'Flow Editing in After Effects', at: '02:52' },
    '09': { name: 'Flash', rule: 'Let the subject show through the flash.', source: 'aaronWORLDD', title: 'My Favourite Transition Is Stupidly Simple', at: '04:08' },
    '10': { name: 'Motion design', rule: 'Change the shape. Keep the same material.', source: 'Creative Mind', title: 'Motion Graphics With Claude', at: '05:16' },
    '11': { name: 'Color', rule: 'Mute nearby colors so one stands out.', source: 'Andrew', title: 'How to Color Grade Like a Pro', at: '03:06' },
    '12': { name: 'Solo effects', rule: 'Mute voice and music. Cut effects that fight the action.', source: 'Tim Runia', title: 'Three Sound Effects for Storytelling', at: '09:44' },
    '13': { name: 'Silence', rule: 'Drop the sound before the reveal.', source: 'Christopher Balladarez', title: 'How I Sound Design My Cinematic Films', at: '04:46' },
    '14': { name: 'Rhythm', rule: 'Keep one pulse under uneven cuts.', source: 'Skymography', title: 'How to Sound Design Anything', at: '12:57' },
    '15': { name: 'Reverb', rule: 'Reverb on the tail, never on the hit.', source: 'Gaku Lange', title: 'How I Improved My Sound Design', at: '06:56' },
    '16': { name: 'Sound bridges', rule: 'Run one unbroken sound across the angles.', source: 'Elliott Sauvage', title: 'My Sound Design Process', at: '10:46' },
    '17': { name: 'Script', rule: 'Open on the chore. Show the control that ends it.', source: 'Skale', title: 'Writing a Launch Script', at: '' },
    '18': { name: 'Texture', rule: 'Keep texture only where the words stay legible.', source: 'VETTED', title: 'Fixe Studio on Mixed Media', at: '' },
    '19': { name: 'Callbacks', rule: 'Bring an earlier shot back wider.', source: 'VETTED', title: 'Red5 on Editing', at: '' },
    '20': { name: 'Gesture cuts', rule: 'Cut between places through the same gesture.', source: 'Beech', title: 'GTE × Polymarket breakdown', at: '06:04' },
    '21': { name: 'Layers', rule: 'Keep screen graphics on their own layer.', source: 'Beech', title: 'Whop GTA-inspired spot breakdown', at: '05:27' },
    '22': { name: 'Hold a shot', rule: 'Start the counter early. Hold the final figure.', source: 'Beech', title: 'Whop $2B milestone breakdown', at: '10:17' },
    J: { name: 'J-cut', rule: 'Start the sound before the picture.', source: 'Editing convention', title: 'Sound leads the cut', at: '' },
  };

  // Sound lengths in seconds, shared by the mixer, the HUD and the lint.
  const SFX = { whoosh: 0.5, impact: 0.9, click: 0.05, riser: 1.2, thud: 0.25, tick: 0.03 };

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const smooth = p => { p = clamp(p); return p * p * (3 - 2 * p); };
  const easeOut = p => 1 - Math.pow(1 - clamp(p), 3);
  const inside = (windows, t) => windows.some(([a, b]) => t >= a && t < b);
  const words = text => (text || '').replace(/\*/g, '').split(/\s+/).filter(Boolean).length;
  const ems = text => ((text || '').match(/\*/g) || []).length / 2;
  const changed = (a, b) => {
    const x = a.replace(/\*/g, '').split(/\s+/), y = b.replace(/\*/g, '').split(/\s+/).filter(Boolean);
    return y.filter((w, i) => w !== x[i]).length;
  };

  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909), (s >>>= 0) / 4294967296));
  }

  // ---- Timeline -----------------------------------------------------------

  function compile(board) {
    let t = 0;
    const shots = board.shots.map((s, i) => {
      const shot = { ...s, i, t0: t, t1: t + s.dur };
      t += s.dur;
      return shot;
    });
    const duration = +t.toFixed(4);
    const music = board.music || {};
    const beat = music.bpm ? 60 / music.bpm : 0;
    const beats = [];
    if (beat) for (let b = music.offset || 0; b < duration - 1e-6; b += beat) beats.push(+b.toFixed(4));
    const quiet = shots.filter(s => s.quiet).map(s => [s.t0 - s.quiet, s.t0]);
    const musicOff = shots.filter(s => s.music === 'drop').map(s => [s.t0, s.t1]);
    const silent = t => inside(quiet, t);
    const sfx = [];
    for (const s of shots) for (const c of s.sfx || []) {
      const at = +(s.t0 + c.at).toFixed(4);
      if (!silent(at) && at >= 0 && at < duration) sfx.push({ ...c, at, shot: s.i, len: SFX[c.type] || 0.3 });
    }
    sfx.sort((a, b) => a.at - b.at);
    const pulse = [];
    for (const b of beats) {
      if (!silent(b) && !inside(musicOff, b)) pulse.push({ type: 'kick', at: b });
      const h = +(b + beat / 2).toFixed(4);
      if (h < duration && !silent(h) && !inside(musicOff, h)) pulse.push({ type: 'hat', at: h });
    }
    const moves = [...new Set(shots.map(s => s.rule).filter(Boolean))]
      .sort((a, b) => (a === 'J') - (b === 'J') || a.localeCompare(b));
    return { ...board, shots, duration, beat, beats, quiet, musicOff, sfx, pulse, moves };
  }

  function shotAt(film, t) {
    const shots = film.shots;
    for (let i = shots.length - 1; i >= 0; i--) if (t >= shots[i].t0) return shots[i];
    return shots[0];
  }

  function circleAt(s, lt) {
    const c = s.circle;
    if (!c) return null;
    const p = smooth(lt / s.dur);
    return { x: lerp(c.x, c.x1 ?? c.x, p), y: lerp(c.y, c.y1 ?? c.y, p), r: lerp(c.r, c.r1 ?? c.r, p) };
  }

  // Horizontal offset for a carried cut. The outgoing shot leaves at speed v;
  // the incoming shot enters at the same speed and eases to rest.
  function carryOffset(film, s, lt) {
    const next = film.shots[s.i + 1];
    let dx = 0;
    if (next && next.join === 'carry' && lt > s.dur - CARRY_OUT) dx -= (next.speed || 2400) * (lt - (s.dur - CARRY_OUT));
    if (s.join === 'carry' && lt < CARRY_IN) {
      const v = s.speed || 2400, d = v * CARRY_IN / 3;
      dx += d * Math.pow(1 - lt / CARRY_IN, 3);
    }
    return dx;
  }

  function flashAlpha(film, s, lt) {
    let a = 0;
    if (s.join === 'flash' && lt < FLASH_IN) a = (s.flash ?? 0.85) * (1 - lt / FLASH_IN);
    const next = film.shots[s.i + 1];
    if (next && next.join === 'flash' && lt > s.dur - FLASH_OUT) a = Math.max(a, (next.flash ?? 0.85) * (lt - (s.dur - FLASH_OUT)) / FLASH_OUT);
    return a;
  }

  // Loudness from 0 to 1, used for the HUD waveform and the tests.
  function level(film, t) {
    if (inside(film.quiet, t)) return 0;
    let v = inside(film.musicOff, t) ? 0 : 0.16;
    for (const e of film.pulse) {
      const d = t - e.at;
      if (d >= 0 && d < 0.4) v += e.type === 'kick' ? 0.5 * Math.exp(-d * 12) : 0.14 * Math.exp(-d * 40);
    }
    for (const e of film.sfx) {
      const d = t - e.at;
      if (d < 0 || d > e.len) continue;
      const p = d / e.len, g = e.gain ?? 1;
      if (e.type === 'riser') v += 0.55 * p * p * g;
      else if (e.type === 'whoosh') v += 0.45 * Math.sin(Math.PI * p) * g;
      else v += 0.8 * Math.exp(-p * 5) * g;
    }
    return clamp(v);
  }

  // ---- Taste checks -------------------------------------------------------

  function lint(film) {
    const out = [];
    const note = (shot, rule, level, message) => out.push({ shot, rule, level, message });
    const shots = film.shots;
    for (const s of shots) {
      const variants = [s.text, ...(s.swap || []).map(w => w.text)].filter(Boolean);
      if (s.text && !s.fast) {
        // A line needs about 0.4 s to settle plus 0.28 s a word. A word-by-word
        // build is read as it lands, so it needs its build time plus 0.5 s.
        const starts = [s.build === 'words' ? s.buildAt || 0 : 0, ...(s.swap || []).map(w => w.at)];
        const ends = [...(s.swap || []).map(w => w.at), s.dur];
        variants.forEach((text, k) => {
          const built = k === 0 && s.build === 'words' ? words(text) * (s.per || 0.3) + 0.5 : 0;
          // A swap in a locked line is read as the words that changed, not the whole line.
          const fresh = k === 0 ? words(text) : changed(variants[k - 1], text);
          const shown = ends[k] - starts[k], need = Math.max(built, 0.4 + 0.28 * fresh);
          if (shown < need - 1e-6) note(s.i, '08', 'warn', `"${text.replace(/\*/g, '')}" is readable for ${shown.toFixed(2)} s and needs ${need.toFixed(2)} s.`);
        });
      }
      for (const text of variants) if (ems(text) > 1) note(s.i, '11', 'warn', `"${text.replace(/\*/g, '')}" has ${ems(text)} accent words. Keep one.`);
      if (s.join === 'match') {
        const a = shots[s.i - 1] && circleAt(shots[s.i - 1], shots[s.i - 1].dur), b = circleAt(s, 0);
        if (!a || !b) note(s.i, '07', 'warn', 'Match cut with no shape on one side. Give both shots a circle.');
        else {
          const moved = Math.hypot(a.x - b.x, a.y - b.y), grew = Math.abs(a.r - b.r);
          if (moved > 24 || grew > Math.max(24, a.r * 0.15)) note(s.i, '07', 'warn', `The shape jumps ${moved.toFixed(0)} px and changes ${grew.toFixed(0)} px in radius across the match cut.`);
        }
      }
      if (s.join === 'flash' && (s.flash ?? 0.85) >= 0.95) note(s.i, '09', 'warn', 'The flash goes fully white. Keep it under 0.95 so the subject shows through.');
      if (s.quiet && (s.quiet < 0.3 || s.quiet > 1.5)) note(s.i, '13', 'warn', `${s.quiet} s of silence. Between 0.3 and 1.5 s reads as a held breath.`);
      if (film.beat && s.i > 0 && !s.offbeat) {
        const hit = s.t0 + (s.hit || 0);
        const d = Math.min(...film.beats.map(b => Math.abs(b - hit)));
        if (d > 1 / FPS + 1e-6) note(s.i, '02', 'note', `The action lands ${(d * 1000).toFixed(0)} ms off the beat. Start the cut earlier or mark it offbeat.`);
      }
    }
    const last = shots[shots.length - 1];
    if (last.dur < 2) note(last.i, '22', 'warn', `The end card holds ${last.dur} s. Give it at least 2 s.`);
    if (shots.length >= 6) {
      const lens = shots.map(s => s.dur), mean = lens.reduce((a, b) => a + b, 0) / lens.length;
      if (Math.max(...lens) - Math.min(...lens) < mean * 0.25) note(null, '03', 'note', 'Every shot is about the same length. Break the pace once for the punchline.');
    }
    for (const e of film.sfx) {
      const near = film.sfx.filter(f => f.at >= e.at && f.at < e.at + 1).length;
      if (near > 3) { note(e.shot, '12', 'warn', `${near} effects start within one second at ${e.at.toFixed(2)} s. Solo them and cut the ones that fight.`); break; }
    }
    return out;
  }

  // ---- Picture ------------------------------------------------------------

  const PALETTE = { paper: '#f2ede3', ink: '#141414', accent: '#2347ff', night: '#0a1233', muted: '#d8d1c3', white: '#ffffff' };
  const SERIF = '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif';
  const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
  const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

  function tokens(text) {
    const out = [];
    let em = false;
    for (const part of text.split('*')) {
      for (const w of part.split(/\s+/).filter(Boolean)) out.push({ w, em });
      em = !em;
    }
    return out;
  }

  function richLayout(ctx, text, size) {
    return text.split('\n').map(line => {
      const toks = tokens(line);
      let x = 0;
      ctx.font = `${size}px ${SERIF}`;
      const space = ctx.measureText(' ').width;
      for (const t of toks) {
        ctx.font = `${t.em ? 'italic ' : ''}${size}px ${SERIF}`;
        t.x = x; t.width = ctx.measureText(t.w).width; x += t.width + space;
      }
      return { toks, width: Math.max(0, x - space) };
    });
  }

  // Layout comes from the whole line, so words that appear later never push
  // the words already on screen.
  function drawRich(ctx, text, opts) {
    const { size = 72, x = PW / 2, y = PH / 2, align = 'center', color, accent, reveal = Infinity, x0 } = opts;
    const lines = richLayout(ctx, text, size);
    const lh = size * 1.12;
    let n = 0;
    const box = [];
    lines.forEach((line, li) => {
      const left = x0 ?? (align === 'center' ? x - line.width / 2 : x);
      const base = y + (li - (lines.length - 1) / 2) * lh + size * 0.34;
      for (const t of line.toks) {
        if (n++ >= reveal) continue;
        ctx.font = `${t.em ? 'italic ' : ''}${size}px ${SERIF}`;
        ctx.fillStyle = t.em ? accent : color;
        ctx.textAlign = 'left';
        ctx.fillText(t.w, left + t.x, base);
        if (t.em) box.push({ x: left + t.x, y: base - size * 0.8, w: t.width, h: size });
      }
    });
    return { lines, box };
  }

  function bgColor(s, pal) {
    return pal[s.bg || 'paper'] || s.bg;
  }
  function inkOn(s, pal) {
    return ['accent', 'night'].includes(s.bg) ? pal.white : pal.ink;
  }
  function accentOn(s, pal) {
    return s.bg === 'accent' ? pal.white : s.bg === 'night' ? '#8fa6ff' : pal.accent;
  }

  function drawGlobe(ctx, c, t, pal, style) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.fillStyle = pal.accent;
    ctx.fill();
    if (style !== 'solid') {
      ctx.clip();
      ctx.strokeStyle = 'rgba(255,255,255,.32)';
      ctx.lineWidth = Math.max(1, c.r / 90);
      for (let i = 0; i < 8; i++) {
        const rx = Math.abs(Math.cos(i * Math.PI / 8 + t * 0.5)) * c.r;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, rx, c.r, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let k = -3; k <= 3; k++) {
        const y = c.y + c.r * Math.sin(k * Math.PI / 8);
        const half = Math.sqrt(Math.max(0, c.r * c.r - (y - c.y) ** 2));
        ctx.beginPath();
        ctx.moveTo(c.x - half, y);
        ctx.lineTo(c.x + half, y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawMark(ctx, x, y, size, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = size * 0.14;
    ctx.beginPath();
    ctx.arc(x, y, size * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + size * 0.3, y - size * 0.3, size * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function withCamera(ctx, s, lt, draw) {
    const cam = s.camera;
    if (!cam) return draw();
    const p = cam.ease === 'out' ? easeOut(lt / s.dur) : smooth(lt / s.dur);
    const k = lerp(cam.from ?? 1, cam.to ?? 1, p);
    const [ax, ay] = cam.at || [PW / 2, PH / 2];
    ctx.save();
    ctx.translate(ax, ay);
    ctx.scale(k, k);
    ctx.translate(-ax, -ay);
    draw();
    ctx.restore();
  }

  function typeReveal(s, lt) {
    if (s.build !== 'words') return Infinity;
    return Math.floor((lt - (s.buildAt || 0)) / (s.per || 0.3)) + 1;
  }

  function currentText(s, lt) {
    let text = s.text;
    for (const w of s.swap || []) if (lt >= w.at) text = w.text;
    return text;
  }

  const scenes = {
    type(ctx, s, lt, pal, env) {
      if (!s.text) return;
      const size = s.size || 84;
      const opts = { size, x: s.x ?? PW / 2, y: s.y ?? PH / 2, align: s.align || 'center', color: s.color || inkOn(s, pal), accent: s.accentColor || accentOn(s, pal), reveal: typeReveal(s, lt) };
      if (s.swap) {
        // Lock the line: every variant starts where the first one did.
        const first = richLayout(ctx, s.text, size)[0];
        opts.x0 = opts.x - first.width / 2;
      }
      drawRich(ctx, currentText(s, lt), opts);
    },

    wall(ctx, s, lt, pal) {
      const cols = 12, rows = 7, w = 150, h = 112, gap = 16;
      const gx = (PW - cols * (w + gap) + gap) / 2, gy = (PH - rows * (h + gap) + gap) / 2;
      const r = rng(s.seed || 7);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const x = gx + i * (w + gap), y = gy + j * (h + gap), focus = s.focus && s.focus[0] === i && s.focus[1] === j;
        const shade = 200 + Math.floor(r() * 30);
        ctx.fillStyle = focus ? pal.accent : `rgb(${shade},${shade - 6},${shade - 16})`;
        roundRect(ctx, x, y, w, h, 10);
        ctx.fill();
        ctx.fillStyle = focus ? 'rgba(255,255,255,.75)' : 'rgba(0,0,0,.12)';
        ctx.fillRect(x + 14, y + h - 30, w * (0.35 + r() * 0.4), 8);
        ctx.fillRect(x + 14, y + h - 16, w * (0.2 + r() * 0.3), 6);
      }
    },

    ui(ctx, s, lt, pal) {
      const ui = s.ui || {};
      // The window fits what it holds: a field, a toggle, a result.
      const hasResult = (s.steps || []).some(st => st.do === 'result');
      const W = 980, H = 100 + (ui.field != null ? 110 : 0) + (ui.toggle ? 90 : 0) + (hasResult ? 150 : 0);
      const x = (PW - W) / 2, y = (PH - H) / 2;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,.12)';
      ctx.shadowBlur = 40;
      ctx.shadowOffsetY = 16;
      ctx.fillStyle = '#fff';
      roundRect(ctx, x, y, W, H, 22);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#e8e4dc';
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + 32 + i * 22, y + 30, 6, 0, Math.PI * 2); ctx.fill(); }
      ctx.font = `600 22px ${SANS}`;
      ctx.fillStyle = pal.ink;
      ctx.textAlign = 'left';
      ctx.fillText(ui.title || '', x + 110, y + 38);
      const steps = s.steps || [];
      const clicked = steps.some(st => st.do === 'click' && lt >= st.at);
      let row = y + 110;
      if (ui.field != null) {
        ctx.fillStyle = '#f3f1ec';
        roundRect(ctx, x + 40, row - 40, W - 80, 76, 14);
        ctx.fill();
        let typed = '';
        for (const st of steps) if (st.do === 'type' && lt >= st.at) typed = st.text.slice(0, Math.floor((lt - st.at) * (st.cps || 20)));
        ctx.font = `30px ${SANS}`;
        ctx.fillStyle = typed ? pal.ink : '#9b968c';
        ctx.fillText(typed || ui.field, x + 70, row + 8);
        if (typed && Math.floor(lt * 2) % 2 === 0) { ctx.fillStyle = pal.accent; ctx.fillRect(x + 72 + ctx.measureText(typed).width, row - 18, 3, 36); }
        row += 110;
      }
      if (ui.toggle) {
        ctx.font = `28px ${SANS}`;
        ctx.fillStyle = pal.ink;
        ctx.fillText(ui.toggle, x + 70, row + 10);
        const on = clicked, tx = x + W - 150;
        ctx.fillStyle = on ? pal.accent : '#d9d5cc';
        roundRect(ctx, tx, row - 22, 90, 44, 22);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(on ? tx + 68 : tx + 22, row, 17, 0, Math.PI * 2);
        ctx.fill();
        row += 90;
      }
      const result = steps.filter(st => st.do === 'result' && lt >= st.at).pop();
      if (result) {
        const p = easeOut((lt - result.at) / 0.35);
        ctx.globalAlpha = p;
        ctx.fillStyle = '#eef1ff';
        roundRect(ctx, x + 40, row - 30 + (1 - p) * 24, W - 80, 120, 14);
        ctx.fill();
        ctx.fillStyle = pal.accent;
        ctx.font = `600 28px ${SANS}`;
        result.text.split('\n').forEach((line, k) => ctx.fillText(line, x + 70, row + 16 + k * 40 + (1 - p) * 24));
        ctx.globalAlpha = 1;
      }
      // The cursor travels between targets; a ring marks the click.
      let [cx, cy] = s.cursor || [x + W - 60, y + H - 40];
      for (const st of steps) if (st.do === 'move' && lt >= st.at) {
        const p = smooth((lt - st.at) / (st.dur || 0.5));
        cx = lerp(cx, st.x, p); cy = lerp(cy, st.y, p);
      }
      for (const st of steps) if (st.do === 'click' && lt >= st.at && lt < st.at + 0.3) {
        const p = (lt - st.at) / 0.3;
        ctx.strokeStyle = `rgba(35,71,255,${1 - p})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, 10 + p * 36, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = pal.ink;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + 34); ctx.lineTo(cx + 9, cy + 26); ctx.lineTo(cx + 22, cy + 28); ctx.closePath();
      ctx.fill();
      ctx.stroke();
    },

    key(ctx, s, lt, pal) {
      const down = s.press != null && lt >= s.press && lt < s.press + 0.14;
      const W = 560, H = 360, x = (PW - W) / 2, y = (PH - H) / 2 + (down ? 16 : 0);
      ctx.fillStyle = '#05091f';
      roundRect(ctx, x - 8, (PH - H) / 2 + 26, W + 16, H, 40);
      ctx.fill();
      const g = ctx.createLinearGradient(0, y, 0, y + H);
      g.addColorStop(0, down ? '#2a3aa8' : '#3550ff');
      g.addColorStop(1, down ? '#18227a' : '#1c2fb8');
      ctx.fillStyle = g;
      roundRect(ctx, x, y, W, H, 36);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.92)';
      ctx.font = `500 56px ${SANS}`;
      ctx.textAlign = 'center';
      ctx.fillText(s.label || 'return', PW / 2, y + H / 2 + 20);
    },

    counter(ctx, s, lt, pal) {
      const [a, b] = s.count || [0, 100];
      const p = easeOut((lt - (s.countAt || 0)) / (s.countFor || 1));
      const v = Math.round(lerp(a, b, p));
      ctx.font = `${s.size || 220}px ${SERIF}`;
      ctx.fillStyle = accentOn(s, pal);
      ctx.textAlign = 'center';
      ctx.fillText(`${s.prefix || ''}${v.toLocaleString('en-US')}${s.suffix || ''}`, PW / 2, PH / 2 + 30);
      if (s.text) drawRich(ctx, s.text, { size: 48, y: PH / 2 + 150, color: inkOn(s, pal), accent: accentOn(s, pal) });
    },

    end(ctx, s, lt, pal, env) {
      const p = easeOut(lt / 0.5);
      drawMark(ctx, PW / 2 - 150, PH / 2 - 20, 96, pal.accent);
      ctx.globalAlpha = p;
      ctx.font = `600 84px ${SANS}`;
      ctx.fillStyle = inkOn(s, pal);
      ctx.textAlign = 'left';
      ctx.fillText(env.product, PW / 2 - 70, PH / 2 + 8);
      ctx.globalAlpha = 1;
      if (s.text) drawRich(ctx, s.text, { size: 56, y: PH / 2 + 120, color: inkOn(s, pal), accent: accentOn(s, pal), reveal: lt > 0.4 ? Infinity : 0 });
    },
  };

  function drawShot(ctx, film, s, lt, pal) {
    ctx.fillStyle = bgColor(s, pal);
    ctx.fillRect(0, 0, PW, PH);
    ctx.save();
    ctx.translate(carryOffset(film, s, lt), 0);
    withCamera(ctx, s, lt, () => {
      const c = circleAt(s, lt);
      if (c) drawGlobe(ctx, c, s.t0 + lt, pal, s.circle.style);
      (scenes[s.scene || 'type'] || scenes.type)(ctx, s, lt, pal, { product: film.product || 'Product' });
    });
    if (s.overlay) {
      // Type sits on its own layer, outside the camera move, so it stays readable.
      const lines = richLayout(ctx, s.overlay, 64);
      const w = Math.max(...lines.map(l => l.width)) + 80;
      ctx.fillStyle = pal.paper;
      roundRect(ctx, (PW - w) / 2, PH / 2 - 60, w, 120, 12);
      ctx.fill();
      drawRich(ctx, s.overlay, { size: 64, color: pal.ink, accent: pal.accent });
    }
    ctx.restore();
    const a = flashAlpha(film, s, lt);
    if (a > 0) { ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(0, 0, PW, PH); }
  }

  // ---- Breakdown HUD -------------------------------------------------------

  function drawHud(ctx, film, t, thumbs) {
    const y0 = HUD.pic, W = HUD.w, s = shotAt(film, t), move = MOVES[s.rule] || {};
    ctx.fillStyle = '#0c0d10';
    ctx.fillRect(0, y0, W, HUD.h - y0);
    ctx.textAlign = 'left';
    ctx.font = `500 18px ${MONO}`;
    ctx.fillStyle = '#8d9099';
    ctx.fillText('EDITING SKILLS', 36, y0 + 52);
    ctx.fillText('TRAINED ON', 360, y0 + 52);
    film.moves.forEach((id, k) => {
      const on = id === s.rule, y = y0 + 98 + k * 40;
      ctx.font = `${on ? 600 : 400} 28px ${SANS}`;
      ctx.fillStyle = on ? '#ffe45c' : '#e9e9ec';
      ctx.fillText(`${on ? '•' : ' '}${id === 'J' ? '—' : id} ${MOVES[id].name}`, 22, y);
    });
    ctx.font = `700 28px ${SANS}`;
    ctx.fillStyle = '#fff';
    ctx.fillText(move.source || '', 520, y0 + 54);
    ctx.font = `500 22px ${MONO}`;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#c9cbd1';
    ctx.fillText(move.at || '', W - 36, y0 + 54);
    ctx.textAlign = 'left';
    ctx.font = `24px ${SANS}`;
    ctx.fillStyle = '#b4b7bf';
    ctx.fillText(move.title || '', 360, y0 + 94);
    // The rule, wrapped to two lines at most.
    ctx.font = `50px ${SERIF}`;
    ctx.fillStyle = '#fff';
    const said = s.say || move.rule || '';
    const lines = [];
    let line = '';
    for (const w of said.split(' ')) {
      const next = line ? `${line} ${w}` : w;
      if (ctx.measureText(next).width > W - 400 && line) { lines.push(line); line = w; } else line = next;
    }
    lines.push(line);
    lines.slice(0, 2).forEach((l, k) => ctx.fillText(l, 360, y0 + 158 + k * 56));
    // What sound is playing in this shot.
    const cues = [...new Set((s.sfx || []).map(c => c.label || c.type))].slice(0, 6);
    ctx.font = `22px ${SANS}`;
    ctx.fillStyle = '#b4b7bf';
    cues.forEach((c, k) => ctx.fillText(c, 400 + (k % 3) * 210, y0 + 286 + Math.floor(k / 3) * 28));
    ctx.fillStyle = cues.length ? '#ffe45c' : '#555';
    for (let k = 0; k < 5; k++) ctx.fillRect(362 + k * 6, y0 + 290 - (k + 1) * 3 * (cues.length ? 1 : 0.3), 3, (k + 1) * 3 * (cues.length ? 1 : 0.3));

    // A seven second window that follows the playhead.
    const x0 = 360, x1 = W - 36, span = 7;
    const ws = clamp(t - span / 2, 0, Math.max(0, film.duration - span));
    const X = v => x0 + (v - ws) / span * (x1 - x0);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0 + 330, x1 - x0, 410);
    ctx.clip();
    ctx.font = `16px ${MONO}`;
    ctx.fillStyle = '#8d9099';
    for (let k = Math.ceil(ws); k <= ws + span; k++) ctx.fillText(String(k).padStart(2, '0'), X(k) + 4, y0 + 350);
    for (const sh of film.shots) {
      if (sh.t1 < ws || sh.t0 > ws + span) continue;
      const a = X(sh.t0), b = X(sh.t1);
      if (thumbs && thumbs[sh.i]) ctx.drawImage(thumbs[sh.i], a, y0 + 362, b - a - 2, 70);
      else { ctx.fillStyle = '#2a2d36'; ctx.fillRect(a, y0 + 362, b - a - 2, 70); }
      if (sh === s) { ctx.strokeStyle = '#ffe45c'; ctx.lineWidth = 3; ctx.strokeRect(a + 1.5, y0 + 363.5, b - a - 5, 67); }
      ctx.fillStyle = '#2d7fe0';
      ctx.fillRect(a, y0 + 446, b - a - 2, 22);
      if (sh.text) { ctx.fillStyle = '#5fb0ff'; ctx.fillRect(a, y0 + 474, b - a - 2, 22); }
    }
    for (const e of film.sfx) {
      if (e.at + e.len < ws || e.at > ws + span) continue;
      ctx.fillStyle = '#8fd0ff';
      ctx.fillRect(X(e.at), y0 + 502 + (e.shot % 2) * 16, Math.max(6, X(e.at + e.len) - X(e.at)), 12);
    }
    ctx.fillStyle = '#3c6fd1';
    for (let v = Math.floor(ws * 10) / 10; v < ws + span; v += 0.1) {
      if (!inside(film.quiet, v) && !inside(film.musicOff, v)) ctx.fillRect(X(v), y0 + 540, (x1 - x0) / span / 10 + 0.5, 14);
    }
    // Waveform from the same mix the speakers play.
    ctx.fillStyle = '#4fe0b0';
    for (let px = x0; px < x1; px += 3) {
      const v = level(film, ws + (px - x0) / (x1 - x0) * span), h = 4 + v * 70;
      ctx.fillRect(px, y0 + 640 - h / 2, 2, h);
    }
    ctx.restore();
    const ph = X(t);
    ctx.fillStyle = '#ffe45c';
    ctx.fillRect(ph - 1.5, y0 + 340, 3, 340);
    ctx.beginPath();
    ctx.moveTo(ph - 9, y0 + 334); ctx.lineTo(ph + 9, y0 + 334); ctx.lineTo(ph, y0 + 346); ctx.closePath();
    ctx.fill();
  }

  // ---- Sound --------------------------------------------------------------

  function noiseBuffer(ac) {
    const buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = buf.getChannelData(0), r = rng(91);
    for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
    return buf;
  }

  function impulse(ac, seconds) {
    const len = Math.floor(ac.sampleRate * seconds), buf = ac.createBuffer(2, len, ac.sampleRate), r = rng(17);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (r() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    return buf;
  }

  // Schedule every sound from film time `from` onward into `dest`.
  function scheduleAudio(ac, film, from, dest) {
    const t0 = ac.currentTime + 0.05 - from;
    const at = t => t0 + t;
    const bus = ac.createGain();
    bus.gain.value = 0.55;
    const comp = ac.createDynamicsCompressor();
    const out = ac.createGain();
    out.gain.value = 0.8; // headroom after the compressor's makeup gain
    bus.connect(comp).connect(out).connect(dest);
    const reverb = ac.createConvolver();
    reverb.buffer = impulse(ac, 1.8);
    reverb.connect(bus);
    const noise = noiseBuffer(ac);
    const nodes = [];
    const src = (node, start, stop) => { node.start(Math.max(ac.currentTime, start)); node.stop(Math.max(ac.currentTime + 0.01, stop)); nodes.push(node); };
    const live = time => time >= from;

    // A pad that ducks out for silences and music drops.
    const pad = ac.createGain();
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 900;
    lp.connect(pad).connect(bus);
    for (const f of film.padNotes || [110, 164.8, 220, 261.6]) {
      const o = ac.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f;
      o.detune.value = (f % 7) - 3;
      o.connect(lp);
      src(o, at(from), at(film.duration) + 0.2);
    }
    pad.gain.setValueAtTime(0.035, ac.currentTime);
    for (const [a, b] of [...film.quiet, ...film.musicOff]) {
      if (b < from) continue;
      pad.gain.setValueAtTime(0.035, Math.max(ac.currentTime, at(a) - 0.04));
      pad.gain.linearRampToValueAtTime(0, Math.max(ac.currentTime, at(a)));
      pad.gain.setValueAtTime(0, Math.max(ac.currentTime, at(b)));
      pad.gain.linearRampToValueAtTime(0.035, Math.max(ac.currentTime, at(b) + 0.05));
    }
    pad.gain.setValueAtTime(pad.gain.value, at(film.duration) - 0.6);
    pad.gain.linearRampToValueAtTime(0, at(film.duration));

    const env = (g, start, peak, attack, decay) => {
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(peak, start + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, start + attack + decay);
    };
    const noiseThrough = (filter, start, len) => {
      const n = ac.createBufferSource();
      n.buffer = noise;
      n.loop = true;
      n.connect(filter);
      src(n, start, start + len + 0.05);
    };

    for (const e of film.pulse) {
      if (!live(e.at)) continue;
      const s = at(e.at), g = ac.createGain();
      g.connect(bus);
      if (e.type === 'kick') {
        const o = ac.createOscillator();
        o.frequency.setValueAtTime(120, s);
        o.frequency.exponentialRampToValueAtTime(45, s + 0.12);
        o.connect(g);
        env(g, s, 0.7, 0.004, 0.28);
        src(o, s, s + 0.32);
      } else {
        const hp = ac.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 7000;
        hp.connect(g);
        env(g, s, 0.12, 0.002, 0.05);
        noiseThrough(hp, s, 0.06);
      }
    }

    for (const e of film.sfx) {
      if (!live(e.at)) continue;
      const s = at(e.at), g = ac.createGain(), k = e.gain ?? 1;
      g.connect(bus);
      if (e.type === 'whoosh' || e.type === 'riser') {
        const bp = ac.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.value = 1.4;
        bp.frequency.setValueAtTime(e.type === 'riser' ? 300 : 500, s);
        bp.frequency.exponentialRampToValueAtTime(e.type === 'riser' ? 5000 : 2600, s + e.len);
        bp.connect(g);
        if (e.type === 'riser') {
          g.gain.setValueAtTime(0.0001, s);
          g.gain.exponentialRampToValueAtTime(0.5 * k, s + e.len);
          g.gain.linearRampToValueAtTime(0, s + e.len + 0.02);
        } else env(g, s, 0.6 * k, e.len * 0.45, e.len * 0.55);
        noiseThrough(bp, s, e.len);
      } else if (e.type === 'impact' || e.type === 'thud') {
        const o = ac.createOscillator();
        o.frequency.setValueAtTime(e.type === 'impact' ? 80 : 110, s);
        o.frequency.exponentialRampToValueAtTime(38, s + e.len * 0.7);
        o.connect(g);
        env(g, s, 0.9 * k, 0.003, e.len);
        src(o, s, s + e.len + 0.05);
        if (e.type === 'impact') {
          // Reverb on the tail: the send opens after the hit has landed.
          const send = ac.createGain();
          send.gain.setValueAtTime(0, s);
          send.gain.linearRampToValueAtTime(0.6 * k, s + 0.08);
          g.connect(send).connect(reverb);
        }
      } else {
        const o = ac.createOscillator();
        o.type = 'square';
        o.frequency.value = e.type === 'tick' ? 3200 : 2100;
        o.connect(g);
        env(g, s, 0.18 * k, 0.001, e.len);
        src(o, s, s + e.len + 0.02);
      }
    }
    return {
      stop() {
        for (const n of nodes) try { n.stop(); } catch (_) { /* already stopped */ }
        out.disconnect();
      },
    };
  }

  async function renderAudio(film, sampleRate = 48000) {
    const ac = new OfflineAudioContext(2, Math.ceil(film.duration * sampleRate), sampleRate);
    scheduleAudio(ac, film, 0, ac.destination);
    return ac.startRendering();
  }

  function toWav(buffer) {
    const ch = buffer.numberOfChannels, n = buffer.length, rate = buffer.sampleRate;
    const data = new DataView(new ArrayBuffer(44 + n * ch * 2));
    const str = (o, s) => [...s].forEach((c, i) => data.setUint8(o + i, c.charCodeAt(0)));
    str(0, 'RIFF'); data.setUint32(4, 36 + n * ch * 2, true); str(8, 'WAVEfmt ');
    data.setUint32(16, 16, true); data.setUint16(20, 1, true); data.setUint16(22, ch, true);
    data.setUint32(24, rate, true); data.setUint32(28, rate * ch * 2, true); data.setUint16(32, ch * 2, true);
    data.setUint16(34, 16, true); str(36, 'data'); data.setUint32(40, n * ch * 2, true);
    const chans = [...Array(ch)].map((_, c) => buffer.getChannelData(c));
    let o = 44;
    for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++, o += 2) data.setInt16(o, clamp(chans[c][i], -1, 1) * 32767, true);
    return new Blob([data], { type: 'audio/wav' });
  }

  // ---- Player -------------------------------------------------------------

  function create(canvas, board, opts = {}) {
    const film = compile(board);
    const pal = { ...PALETTE, ...(board.palette || {}) };
    const hud = opts.hud !== false;
    canvas.width = hud ? HUD.w : PW;
    canvas.height = hud ? HUD.h : PH;
    const ctx = canvas.getContext('2d');
    const picture = t => {
      const s = shotAt(film, t);
      drawShot(ctx, film, s, Math.min(t - s.t0, s.dur - 1e-6), pal);
    };
    let thumbs = null;
    if (hud) {
      thumbs = film.shots.map(s => {
        const c = document.createElement('canvas');
        c.width = 160; c.height = 90;
        const x = c.getContext('2d');
        x.scale(160 / PW, 90 / PH);
        drawShot(x, film, s, s.dur * 0.6, pal);
        return c;
      });
    }
    function renderAt(t) {
      t = clamp(t, 0, film.duration);
      if (!hud) return picture(t);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, HUD.w, HUD.pic);
      ctx.clip();
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, HUD.w, HUD.pic);
      ctx.scale(HUD.w / PW, HUD.pic / PH);
      picture(t);
      ctx.restore();
      drawHud(ctx, film, t, thumbs);
    }
    return { film, renderAt, duration: film.duration, lint: () => lint(film) };
  }

  const api = { create, compile, lint, level, shotAt, circleAt, carryOffset, flashAlpha, scheduleAudio, renderAudio, toWav, MOVES, SFX, PW, PH, HUD, FPS, CARRY_IN, CARRY_OUT };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Film = api;
})(typeof window !== 'undefined' ? window : globalThis);
