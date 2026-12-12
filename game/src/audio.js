// audio.js — procedural WebAudio sound effects. No audio files: every
// clink, thud and chime is synthesized from oscillators and noise.

let ctx = null;
let master = null;
let muted = false;

function ensureContext() {
  if (typeof window === 'undefined') return null;
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.32;
  const softener = ctx.createDynamicsCompressor();
  master.connect(softener);
  softener.connect(ctx.destination);
  return ctx;
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.32;
}

export function isMuted() {
  return muted;
}

function tone({ freq = 440, end = null, type = 'sine', dur = 0.15, gain = 0.5, delay = 0 }) {
  if (muted || !ensureContext()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (end !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, end), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.008);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp);
  amp.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise({ dur = 0.2, gain = 0.4, delay = 0, low = 400, high = 4000 }) {
  if (muted || !ensureContext()) return;
  const t0 = ctx.currentTime + delay;
  const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime((low + high) / 2, t0);
  filter.Q.value = 0.7;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  source.connect(filter);
  filter.connect(amp);
  amp.connect(master);
  source.start(t0);
}

export const sfx = {
  click() {
    tone({ freq: 660, end: 520, type: 'triangle', dur: 0.07, gain: 0.25 });
  },
  hover() {
    tone({ freq: 880, type: 'sine', dur: 0.04, gain: 0.06 });
  },
  drawCard() {
    noise({ dur: 0.12, gain: 0.12, low: 1200, high: 5200 });
  },
  playCard() {
    noise({ dur: 0.18, gain: 0.22, low: 700, high: 3600 });
    tone({ freq: 320, end: 540, type: 'triangle', dur: 0.14, gain: 0.18 });
  },
  hit() {
    tone({ freq: 150, end: 55, type: 'square', dur: 0.16, gain: 0.4 });
    noise({ dur: 0.14, gain: 0.35, low: 200, high: 1600 });
  },
  heavyHit() {
    tone({ freq: 110, end: 38, type: 'square', dur: 0.28, gain: 0.55 });
    noise({ dur: 0.3, gain: 0.45, low: 120, high: 1100 });
  },
  block() {
    tone({ freq: 1180, type: 'triangle', dur: 0.12, gain: 0.28 });
    tone({ freq: 1760, type: 'sine', dur: 0.18, gain: 0.18, delay: 0.02 });
  },
  burn() {
    noise({ dur: 0.35, gain: 0.25, low: 900, high: 6000 });
  },
  heal() {
    tone({ freq: 523, type: 'sine', dur: 0.22, gain: 0.25 });
    tone({ freq: 784, type: 'sine', dur: 0.3, gain: 0.22, delay: 0.09 });
  },
  coin() {
    tone({ freq: 1318, type: 'square', dur: 0.07, gain: 0.14 });
    tone({ freq: 1760, type: 'square', dur: 0.16, gain: 0.14, delay: 0.06 });
  },
  power() {
    tone({ freq: 262, end: 523, type: 'sawtooth', dur: 0.3, gain: 0.16 });
    tone({ freq: 784, type: 'sine', dur: 0.35, gain: 0.2, delay: 0.12 });
  },
  enemyDown() {
    tone({ freq: 392, end: 98, type: 'triangle', dur: 0.4, gain: 0.35 });
    noise({ dur: 0.35, gain: 0.25, low: 300, high: 2000 });
  },
  hurt() {
    tone({ freq: 220, end: 110, type: 'sawtooth', dur: 0.2, gain: 0.3 });
  },
  victory() {
    [523, 659, 784, 1046].forEach((freq, i) =>
      tone({ freq, type: 'triangle', dur: 0.34, gain: 0.3, delay: i * 0.13 }));
  },
  defeat() {
    [392, 330, 262, 196].forEach((freq, i) =>
      tone({ freq, type: 'triangle', dur: 0.42, gain: 0.3, delay: i * 0.18 }));
  },
  mapStep() {
    tone({ freq: 440, end: 587, type: 'triangle', dur: 0.12, gain: 0.2 });
  },
  denied() {
    tone({ freq: 196, type: 'square', dur: 0.12, gain: 0.18 });
    tone({ freq: 185, type: 'square', dur: 0.16, gain: 0.18, delay: 0.09 });
  },
};
