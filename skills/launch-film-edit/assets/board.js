// Tern: a fictional meeting-notes app. Replace the copy, keep the joins.
// Every duration is a whole number of beats at 100 bpm (0.6 s), so each cut lands on the pulse.
(function (root) {
  const board = {
    product: 'Tern',
    music: { bpm: 100 },
    shots: [
      { id: 'chore', dur: 2.4, rule: '17', say: 'Open on the chore the buyer wants gone.',
        text: 'Every week starts with *forty calls.*', y: 720, size: 72,
        circle: { x: 800, y: 330, r: 140, r1: 160 },
        sfx: [{ at: 0, type: 'thud', label: 'Paper' }] },

      { id: 'match', dur: 1.8, rule: '07', join: 'match',
        text: 'Most end with *no notes.*', y: 760, size: 72,
        circle: { x: 800, y: 330, r: 160, r1: 300 },
        sfx: [{ at: -0.25, type: 'whoosh', label: 'Whoosh' }] },

      { id: 'crowd', dur: 2.4, rule: '06', say: 'Pull the camera back for scale.', scene: 'wall',
        camera: { from: 2.6, to: 1, at: [1049, 322], ease: 'out' }, focus: [7, 2],
        overlay: 'Your calendar is *fuller* than ever.',
        sfx: [{ at: 0, type: 'whoosh', label: 'Camera' }] },

      { id: 'still', dur: 3.0, rule: '02', say: 'Land each word on the beat.', bg: 'night',
        text: "And you're still taking notes *by hand.*", build: 'words', per: 0.3,
        sfx: [{ at: 0, type: 'tick', label: 'Pulse' }] },

      { id: 'stop', dur: 0.6, rule: '03', say: 'Break the pace for the punchline.', bg: 'accent', fast: true,
        text: 'Stop.', size: 220,
        sfx: [{ at: 0, type: 'impact', label: 'Impact' }] },

      { id: 'record', dur: 3.6, rule: '05', scene: 'ui',
        ui: { title: 'Tern', toggle: 'Record this call' }, cursor: [1240, 640],
        steps: [
          { at: 0.3, do: 'move', x: 1182, y: 382, dur: 0.6 },
          { at: 1.2, do: 'click' },
          { at: 1.6, do: 'result', text: 'Recording.\nTern is taking the notes.' },
        ],
        sfx: [{ at: 1.2, type: 'click', label: 'Toggle' }, { at: 1.6, type: 'tick', label: 'Result' }] },

      { id: 'talk', dur: 1.8, rule: 'J', say: 'Start the sound before the picture.', bg: 'night',
        text: 'You just *talk.*', size: 110,
        sfx: [{ at: -0.6, type: 'whoosh', label: 'Voice lead' }] },

      { id: 'swap', dur: 4.8, rule: '07', say: 'Lock the line and swap one word.',
        text: 'Tern writes the *summary.*',
        swap: [{ at: 1.6, text: 'Tern writes the *action items.*' }, { at: 3.2, text: 'Tern writes the *follow-ups.*' }],
        sfx: [{ at: 1.6, type: 'tick', label: 'Swap' }, { at: 3.2, type: 'tick', label: 'Swap' }] },

      { id: 'carry', dur: 2.4, rule: '08', join: 'carry', speed: 2400, bg: 'accent',
        text: 'Every call, *searchable.*', size: 96,
        sfx: [{ at: -0.2, type: 'whoosh', label: 'Carry' }] },

      { id: 'key', dur: 1.8, rule: '01', say: 'Press once. Skip the waiting.', scene: 'key', bg: 'night', press: 0.6,
        sfx: [{ at: 0.6, type: 'click', label: 'Key' }] },

      { id: 'reveal', dur: 2.4, rule: '13', quiet: 0.8, bg: 'night',
        text: '“What did we promise *Dana?*”', size: 84,
        sfx: [{ at: 0, type: 'impact', label: 'Reveal' }] },

      { id: 'counter', dur: 3.0, rule: '22', scene: 'counter',
        count: [0, 12], countAt: 0.2, countFor: 1.4, suffix: ' hours',
        text: 'back every *month.*',
        sfx: [{ at: 1.6, type: 'thud', label: 'Land' }] },

      { id: 'callback', dur: 2.4, rule: '19', say: 'Frame the offer with the first shot.',
        circle: { x: 800, y: 450, r: 520, r1: 560 }, color: '#ffffff', accentColor: '#d6ddff',
        text: 'Try Tern *free.*', size: 110,
        sfx: [{ at: -0.3, type: 'whoosh', label: 'Callback' }] },

      { id: 'end', dur: 3.0, rule: '22', say: 'Hold the end card long enough to read.', scene: 'end',
        text: 'Notes that *write themselves.*' },
    ],
  };
  if (typeof module !== 'undefined') module.exports = board;
  else root.BOARD = board;
})(typeof window !== 'undefined' ? window : globalThis);
