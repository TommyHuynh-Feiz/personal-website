// The built-in songs, played live by the browser (no audio files).
// Each song is a list of chords and melody notes plus a `step` function that plays one 16th note at a time.
// Notes are MIDI numbers: 60 is middle C, +1 is one half step up, +12 is one octave up.

/* ================= instruments ================= */

const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const connectAll = (node, dests) => [].concat(dests).forEach((d) => node.connect(d));

// a plain tone (used for the clock tick)
function note(a, dests, m, t, dur, { type = 'triangle', vol = 0.1, attack = 0.01, release = 0.25 } = {}) {
  const o = a.ctx.createOscillator();
  o.type = type;
  o.frequency.value = hz(m);
  const g = a.ctx.createGain();
  const hold = t + Math.max(attack, dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.setValueAtTime(vol, hold);
  g.gain.exponentialRampToValueAtTime(0.0001, hold + release);
  o.connect(g);
  connectAll(g, dests);
  o.start(t);
  o.stop(hold + release + 0.05);
}

// filtered white noise: the base of the cymbals and snares
function hiss(a, t, { vol, decay, type, freq, q = 1 }) {
  const s = a.ctx.createBufferSource();
  s.buffer = a.noise;
  const f = a.ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = a.ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  s.connect(f);
  f.connect(g);
  g.connect(a.bus);
  s.start(t, Math.random() * 0.5);
  s.stop(t + decay + 0.02);
}

function kick(a, t, vol = 0.8) {
  const o = a.ctx.createOscillator();
  const g = a.ctx.createGain();
  o.frequency.setValueAtTime(140, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
  o.connect(g);
  g.connect(a.bus);
  o.start(t);
  o.stop(t + 0.35);
}

function snare(a, t, vol = 0.1) {
  hiss(a, t, { vol, decay: 0.16, type: 'bandpass', freq: 1900, q: 0.8 });
  note(a, a.bus, 54, t, 0.01, { vol: vol * 0.6, release: 0.08 });
}

const ride = (a, t, vol = 0.035) => hiss(a, t, { vol, decay: 0.5, type: 'bandpass', freq: 8500, q: 0.6 });
const chick = (a, t, vol = 0.04) => hiss(a, t, { vol, decay: 0.04, type: 'highpass', freq: 6000 });
const openHat = (a, t, vol = 0.03) => hiss(a, t, { vol, decay: 0.22, type: 'highpass', freq: 7000 });

// brushes: a soft swish on the snare
function brush(a, t, vol = 0.04) {
  const s = a.ctx.createBufferSource();
  s.buffer = a.noise;
  const f = a.ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = 2600;
  f.Q.value = 0.5;
  const g = a.ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
  s.connect(f);
  f.connect(g);
  g.connect(a.bus);
  s.start(t, Math.random() * 0.5);
  s.stop(t + 0.25);
}

// electric piano (FM bell tone, like a Rhodes)
function keys(a, dests, m, t, dur, vol = 0.05) {
  const f = hz(m);
  const car = a.ctx.createOscillator();
  car.frequency.value = f;
  const mod = a.ctx.createOscillator();
  mod.frequency.value = f;
  const depth = a.ctx.createGain();
  depth.gain.setValueAtTime(f * 1.1, t);
  depth.gain.exponentialRampToValueAtTime(f * 0.12, t + 0.7);
  mod.connect(depth);
  depth.connect(car.frequency);
  const g = a.ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.006);
  g.gain.setTargetAtTime(vol * 0.3, t + 0.006, 0.35);
  g.gain.setTargetAtTime(0, t + dur, 0.12);
  car.connect(g);
  connectAll(g, dests);
  const end = t + dur + 0.8;
  [car, mod].forEach((o) => {
    o.start(t);
    o.stop(end);
  });
}

// vibraphone: soft mallet tone with a gentle wobble
function vibes(a, dests, m, t, dur, vol = 0.06) {
  const f = hz(m);
  const g = a.ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.004);
  g.gain.setTargetAtTime(0, t + 0.004, 0.9);
  g.gain.setTargetAtTime(0, t + dur, 0.15);
  const wobble = a.ctx.createGain();
  wobble.gain.value = 1;
  const lfo = a.ctx.createOscillator();
  lfo.frequency.value = 5.2;
  const lfoDepth = a.ctx.createGain();
  lfoDepth.gain.value = 0.25;
  lfo.connect(lfoDepth);
  lfoDepth.connect(wobble.gain);
  const o1 = a.ctx.createOscillator();
  o1.frequency.value = f;
  const o2 = a.ctx.createOscillator();
  o2.frequency.value = f * 4;
  const g2 = a.ctx.createGain();
  g2.gain.setValueAtTime(0.25, t);
  g2.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
  o1.connect(g);
  o2.connect(g2);
  g2.connect(g);
  g.connect(wobble);
  connectAll(wobble, dests);
  const end = t + dur + 1;
  [o1, o2, lfo].forEach((o) => {
    o.start(t);
    o.stop(end);
  });
}

// synth lead: two slightly detuned saw waves through a soft filter, with vibrato that fades in
function lead(a, dests, m, t, dur, vol = 0.028) {
  const f = a.ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 2200;
  f.Q.value = 0.7;
  const g = a.ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.02);
  g.gain.setTargetAtTime(vol * 0.7, t + 0.02, 0.3);
  g.gain.setTargetAtTime(0, t + dur, 0.07);
  const lfo = a.ctx.createOscillator();
  lfo.frequency.value = 5.5;
  const depth = a.ctx.createGain(); // vibrato depth in cents
  depth.gain.setValueAtTime(0, t);
  depth.gain.linearRampToValueAtTime(12, t + Math.min(dur, 0.5));
  lfo.connect(depth);
  const saws = [-7, 7].map((cents) => {
    const o = a.ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = hz(m);
    o.detune.value = cents;
    depth.connect(o.detune);
    o.connect(f);
    return o;
  });
  f.connect(g);
  connectAll(g, dests);
  const end = t + dur + 0.5;
  [lfo, ...saws].forEach((o) => {
    o.start(t);
    o.stop(end);
  });
}

// upright bass: round pluck that fades quickly
function bass(a, m, t, dur, vol = 0.3) {
  const o = a.ctx.createOscillator();
  o.type = 'triangle';
  o.frequency.value = hz(m);
  const f = a.ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.setValueAtTime(1400, t);
  f.frequency.exponentialRampToValueAtTime(380, t + 0.18);
  const g = a.ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.008);
  g.gain.setTargetAtTime(vol * 0.35, t + 0.01, 0.18);
  g.gain.setTargetAtTime(0, t + dur, 0.06);
  o.connect(f);
  f.connect(g);
  g.connect(a.bus);
  o.start(t);
  o.stop(t + dur + 0.4);
}

// funk bass: a plucky synth bass whose filter pops open and snaps shut
function funkBass(a, m, t, dur, vol = 0.2) {
  const saw = a.ctx.createOscillator();
  saw.type = 'sawtooth';
  saw.frequency.value = hz(m);
  const sub = a.ctx.createOscillator();
  sub.frequency.value = hz(m);
  const subVol = a.ctx.createGain();
  subVol.gain.value = 0.7;
  const f = a.ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.Q.value = 5;
  f.frequency.setValueAtTime(2000, t);
  f.frequency.exponentialRampToValueAtTime(240, t + 0.13);
  const g = a.ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.005);
  g.gain.setTargetAtTime(vol * 0.45, t + 0.01, 0.12);
  g.gain.setTargetAtTime(0, t + dur, 0.025);
  saw.connect(f);
  f.connect(g);
  sub.connect(subVol);
  subVol.connect(g);
  g.connect(a.bus);
  const end = t + dur + 0.25;
  [saw, sub].forEach((o) => {
    o.start(t);
    o.stop(end);
  });
}

// swing: the off-beat eighth notes (steps 2, 6, 10, 14) land late, on the triplet
const swing = (pos, t, d) => t + (pos % 4 === 2 ? d * 0.66 : 0);
// shuffle: every other 16th note lands a little late, for a funky bounce
const shuffle = (pos, t, d) => t + (pos % 2 ? d * 0.12 : 0);

/* ================= songs ================= */

// "Midnight Signal": funky acid jazz in E minor for the main channels, with a synth lead.
// Bars 1-8 are the groove, 9-24 the tune, 25-32 the groove again.
const GROOVE = Array(8).fill([]);
const TUNE_A1 = [
  [[2, 71, 2], [4, 74, 1], [6, 76, 3], [10, 74, 1], [11, 71, 2], [14, 69, 2]],
  [[0, 71, 6], [8, 66, 2], [10, 69, 2], [12, 73, 4]],
  [[2, 71, 2], [4, 74, 1], [6, 76, 3], [10, 78, 1], [11, 79, 2], [14, 78, 2]],
  [[0, 76, 6], [8, 73, 2], [10, 74, 2], [12, 71, 4]],
];
const TUNE_B1 = [
  [[0, 79, 3], [3, 78, 1], [4, 76, 2], [6, 74, 2], [8, 71, 4], [12, 74, 2], [14, 76, 2]],
  [[0, 78, 6], [6, 76, 1], [7, 74, 1], [8, 73, 4], [12, 74, 4]],
  [[0, 72, 3], [3, 71, 1], [4, 69, 2], [6, 67, 2], [8, 71, 4], [12, 76, 4]],
  [[0, 75, 4], [4, 74, 2], [6, 75, 2], [8, 78, 4], [12, 81, 2], [14, 78, 2]],
];
const TUNE_A2 = [
  [[2, 83, 2], [4, 81, 1], [6, 79, 3], [10, 78, 1], [11, 76, 2], [14, 74, 2]],
  [[0, 76, 6], [8, 73, 2], [10, 76, 2], [12, 78, 4]],
  [[2, 79, 2], [4, 78, 1], [6, 76, 3], [10, 74, 1], [11, 71, 2], [14, 74, 2]],
  [[0, 73, 4], [4, 71, 2], [6, 69, 2], [8, 73, 8]],
];
const TUNE_B2 = [TUNE_B1[0], TUNE_B1[1], [[0, 72, 4], [4, 76, 4], [8, 79, 4], [12, 83, 4]], [[0, 81, 4], [4, 78, 4], [8, 75, 8]]];
const HOOK = { 10: 71, 12: 74, 14: 76 }; // a short vibes phrase while the lead rests

const MIDNIGHT_SIGNAL = {
  bpm: 104,
  bars: 32,
  echo: { steps: 3, feedback: 0.25, wet: 0.14 },
  // keys: Rhodes chord; bass: [step, note, length] for each bass note in the bar
  chords: [
    { name: 'Em9', keys: [55, 59, 62, 66], bass: [[0, 40, 2], [3, 52, 1], [4, 40, 1], [6, 43, 2], [8, 45, 1], [10, 40, 2], [12, 47, 1], [14, 50, 2]] },
    { name: 'A13', keys: [55, 59, 61, 66], bass: [[0, 45, 2], [3, 57, 1], [4, 45, 1], [6, 43, 2], [8, 45, 1], [10, 47, 2], [12, 49, 1], [14, 50, 2]] },
    { name: 'Em9', keys: [55, 59, 62, 66], bass: [[0, 40, 2], [3, 52, 1], [4, 40, 1], [6, 43, 2], [8, 45, 1], [10, 40, 2], [12, 47, 1], [14, 50, 2]] },
    { name: 'A13', keys: [55, 59, 61, 66], bass: [[0, 45, 2], [3, 57, 1], [4, 45, 1], [6, 43, 2], [8, 45, 1], [10, 47, 2], [12, 49, 1], [14, 50, 2]] },
    { name: 'Cmaj9', keys: [52, 55, 59, 62], bass: [[0, 48, 3], [3, 48, 1], [6, 55, 1], [8, 48, 2], [10, 52, 1], [12, 55, 2], [14, 47, 2]] },
    { name: 'Bm7', keys: [54, 57, 59, 62], bass: [[0, 47, 3], [3, 47, 1], [6, 54, 1], [8, 47, 2], [10, 50, 1], [12, 54, 2], [14, 45, 2]] },
    { name: 'Am9', keys: [55, 59, 60, 64], bass: [[0, 45, 3], [3, 45, 1], [6, 52, 1], [8, 45, 2], [10, 48, 1], [12, 52, 2], [14, 46, 2]] },
    { name: 'B7#9', keys: [57, 62, 63, 66], bass: [[0, 47, 2], [2, 47, 1], [4, 59, 1], [6, 47, 2], [8, 51, 2], [10, 54, 2], [12, 57, 1], [14, 51, 2]] },
  ],
  melody: [...GROOVE, ...TUNE_A1, ...TUNE_B1, ...TUNE_A2, ...TUNE_B2, ...GROOVE],
  step(a, s, t, d) {
    const bar = Math.floor(s / 16);
    const pos = s % 16;
    const ch = this.chords[bar % 8];
    const tt = shuffle(pos, t, d);
    const tune = this.melody[bar];

    // drums: kick on 1 and the "and" of 3, snare on 2 and 4, hi-hats in between
    if (pos === 0 || pos === 10 || (pos === 7 && bar % 2)) kick(a, tt, 0.36);
    if (pos === 4 || pos === 12) snare(a, t, 0.1);
    if (pos === 15 && bar % 4 === 3) snare(a, tt, 0.03); // ghost note into the next bar
    if (pos === 14) openHat(a, t, 0.022);
    else if (pos % 2 === 0) chick(a, t, pos % 4 === 0 ? 0.03 : 0.022);
    else chick(a, tt, 0.01);

    // bass and Rhodes stabs
    for (const [p, m, len] of ch.bass) if (p === pos) funkBass(a, m, tt, d * len * 0.9);
    if (pos === 0 || pos === 6 || pos === 10) ch.keys.forEach((m) => keys(a, a.bus, m, t, d * (pos === 10 ? 3 : 1.5), 0.03));

    // the tune, or the vibes hook every other bar while the lead rests
    if (tune.length) {
      for (const [p, m, len] of tune) if (p === pos) lead(a, [a.bus, a.echo], m, tt, d * len * 0.92);
    } else if (bar % 2 && HOOK[pos]) {
      vibes(a, [a.bus, a.echo], HOOK[pos], t, d * 1.6, 0.045);
    }
  },
};

// "Channel One": relaxed lounge jazz (F major, ii-V-I)
const CHANNEL_ONE = {
  bpm: 92,
  bars: 16,
  echo: { steps: 3, feedback: 0.22, wet: 0.16 },
  chords: [
    { name: 'Gm9', keys: [58, 62, 65, 69], walk: [43, 46, 50, 49] },
    { name: 'C13', keys: [58, 62, 64, 69], walk: [48, 46, 45, 42] },
    { name: 'Fmaj9', keys: [57, 60, 64, 67], walk: [41, 45, 40, 39] },
    { name: 'D7b9', keys: [54, 60, 63, 69], walk: [38, 42, 45, 44] },
  ],
  melody: [
    [[0, 74, 2], [2, 72, 2], [4, 70, 2], [6, 69, 2], [8, 70, 4], [12, 74, 4]],
    [[0, 72, 2], [2, 69, 2], [4, 67, 2], [6, 64, 2], [8, 67, 4], [12, 70, 4]],
    [[0, 69, 6], [6, 67, 2], [8, 64, 2], [10, 65, 2], [12, 67, 4]],
    [[0, 66, 4], [4, 69, 2], [6, 72, 2], [8, 75, 4], [12, 74, 4]],
    [[0, 77, 4], [4, 74, 2], [6, 77, 2], [8, 81, 4], [12, 79, 4]],
    [[0, 76, 2], [2, 74, 2], [4, 72, 2], [6, 70, 2], [8, 69, 4], [12, 67, 4]],
    [[0, 65, 4], [4, 69, 4], [8, 72, 4], [12, 76, 4]],
    [[0, 78, 4], [4, 75, 4], [8, 74, 8]],
    [], [], [], [[12, 69, 2], [14, 72, 2]], // keys and bass take a breath
    [[0, 77, 4], [4, 74, 2], [6, 77, 2], [8, 81, 4], [12, 79, 4]],
    [[0, 76, 2], [2, 74, 2], [4, 72, 2], [6, 70, 2], [8, 69, 4], [12, 67, 4]],
    [[0, 65, 4], [4, 69, 4], [8, 72, 4], [12, 76, 4]],
    [[0, 78, 4], [4, 75, 4], [8, 74, 8]],
  ],
  step(a, s, t, d) {
    const bar = Math.floor(s / 16);
    const pos = s % 16;
    const ch = this.chords[bar % 4];
    const tt = swing(pos, t, d);
    if (pos % 4 === 0) bass(a, ch.walk[pos / 4], t, d * 3.6); // walking bass, one note per beat
    if (pos === 0) ch.keys.forEach((m) => keys(a, a.bus, m, t, d * 5, 0.045)); // comping on 1 ...
    if (pos === 6) ch.keys.forEach((m) => keys(a, a.bus, m, tt, d * 7, 0.035)); // ... and the "and" of 2
    if (pos % 4 === 0 || pos === 6 || pos === 14) ride(a, tt, pos % 4 === 0 ? 0.035 : 0.022); // ding, ding-a-ding
    if (pos === 4 || pos === 12) {
      chick(a, t);
      brush(a, t, 0.035);
    }
    if (pos === 0 || pos === 8) kick(a, t, 0.18);
    for (const [p, m, len] of this.melody[bar]) {
      if (p === pos) vibes(a, [a.bus, a.echo], m, tt, d * len * 0.95, 0.06);
    }
  },
};

// "Welcome Home": slow noir jazz in D minor for the private room, with a ticking clock
const WELCOME_HOME = {
  bpm: 66,
  bars: 16,
  echo: { steps: 6, feedback: 0.38, wet: 0.26 },
  chords: [
    { name: 'Dm(add9)', keys: [53, 57, 62, 64], bass: [38, 45] },
    { name: 'Dm(maj7)', keys: [53, 57, 61, 64], bass: [38, 45] },
    { name: 'Dm7', keys: [53, 57, 60, 64], bass: [38, 45] },
    { name: 'Dm6', keys: [53, 57, 59, 64], bass: [38, 45] },
    { name: 'Bbmaj7', keys: [58, 62, 65, 69], bass: [46, 41] },
    { name: 'Em7b5', keys: [55, 58, 62, 64], bass: [40, 46] },
    { name: 'A7b9', keys: [55, 61, 64, 70], bass: [45, 40] },
    { name: 'A7b9', keys: [55, 61, 64, 70], bass: [45, 39] }, // leading back to D
  ],
  melody: [
    [[0, 74, 6], [6, 72, 2], [8, 69, 8]],
    [[0, 73, 8], [8, 76, 8]],
    [[0, 72, 6], [6, 69, 2], [8, 65, 8]],
    [[0, 71, 8], [8, 74, 4], [12, 77, 4]],
    [[0, 81, 8], [8, 77, 4], [12, 74, 4]],
    [[0, 79, 6], [6, 76, 2], [8, 70, 8]],
    [[0, 73, 4], [4, 76, 4], [8, 79, 4], [12, 82, 4]],
    [[0, 81, 12]],
    [], [], [], [[8, 69, 4], [12, 72, 4]],
    [[0, 81, 8], [8, 77, 4], [12, 74, 4]],
    [[0, 79, 6], [6, 76, 2], [8, 70, 8]],
    [[0, 73, 4], [4, 76, 4], [8, 79, 4], [12, 82, 4]],
    [[0, 81, 12]],
  ],
  step(a, s, t, d) {
    const bar = Math.floor(s / 16);
    const pos = s % 16;
    const ch = this.chords[bar % 8];
    const tt = swing(pos, t, d);
    if (pos === 0) bass(a, ch.bass[0], t, d * 7, 0.3);
    if (pos === 8) bass(a, ch.bass[1], t, d * 7, 0.26);
    if (pos === 0) ch.keys.forEach((m) => keys(a, a.bus, m, t, d * 13, 0.04));
    if (pos === 10) ch.keys.forEach((m) => keys(a, a.bus, m, tt, d * 4, 0.022));
    if (pos % 4 === 0) ride(a, t, 0.022);
    if (pos === 14) ride(a, tt, 0.014);
    if (pos === 4 || pos === 12) brush(a, t, 0.035);
    if (pos % 8 === 0) note(a, a.bus, pos ? 91 : 96, t, 0.004, { type: 'sine', vol: 0.03, release: 0.03 }); // tick-tock
    for (const [p, m, len] of this.melody[bar]) {
      if (p === pos) vibes(a, [a.bus, a.echo], m, tt, d * len * 0.95, 0.055);
    }
  },
};

// The names used by `builtIn` in content.js
export const SONGS = {
  midnightSignal: MIDNIGHT_SIGNAL,
  channelOne: CHANNEL_ONE,
  welcomeHome: WELCOME_HOME,
};
