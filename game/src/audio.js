// Tiny Web Audio synth — every sound is generated, nothing is loaded.
// Rain, clicks, clunks, clock chimes and one (1) purring cat.
let ctx = null, master = null, rainGain = null;
export let muted = false;

function ensure() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  return ctx;
}

export function setMuted(m) {
  muted = m;
  if (master) master.gain.linearRampToValueAtTime(m ? 0 : 0.9, ctx.currentTime + 0.15);
}

function tone(freq, { dur = 0.18, type = "sine", gain = 0.16, slide = 0, delay = 0 } = {}) {
  if (!ensure()) return;
  const t0 = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
}

function noise({ dur = 0.2, gain = 0.12, freq = 900, q = 0.8, delay = 0 } = {}) {
  if (!ensure()) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, (ctx.sampleRate * dur) | 0);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(master); src.start(t0);
}

export function startRain() {
  if (!ensure() || rainGain) return;
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.03 * w) / 1.03; d[i] = last * 3.2; }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 1400;
  rainGain = ctx.createGain(); rainGain.gain.value = 0;
  rainGain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 2.5);
  src.connect(f).connect(rainGain).connect(master); src.start();
  // slow swell, like gusts against the glass
  const lfo = ctx.createOscillator(), lg = ctx.createGain();
  lfo.frequency.value = 0.07; lg.gain.value = 0.018;
  lfo.connect(lg).connect(rainGain.gain); lfo.start();
}

export const sfx = {
  click: () => tone(620, { dur: 0.06, type: "triangle", gain: 0.07 }),
  hover: () => tone(880, { dur: 0.04, type: "sine", gain: 0.025 }),
  pickup: () => { tone(784, { dur: 0.14, type: "triangle", gain: 0.13 }); tone(1175, { dur: 0.22, type: "triangle", gain: 0.11, delay: 0.09 }); },
  rug: () => noise({ dur: 0.35, gain: 0.1, freq: 500 }),
  locked: () => { tone(140, { dur: 0.14, type: "square", gain: 0.08 }); noise({ dur: 0.1, gain: 0.08, freq: 2400, q: 4, delay: 0.02 }); },
  unlock: () => {
    noise({ dur: 0.09, gain: 0.14, freq: 3000, q: 3 });
    tone(220, { dur: 0.22, type: "square", gain: 0.09, slide: -90, delay: 0.07 });
    tone(1046, { dur: 0.3, type: "triangle", gain: 0.1, delay: 0.16 });
  },
  drawer: () => noise({ dur: 0.45, gain: 0.1, freq: 380, q: 1.4 }),
  match: () => { noise({ dur: 0.16, gain: 0.12, freq: 4200, q: 1 }); tone(1568, { dur: 0.3, type: "sine", gain: 0.05, delay: 0.1 }); },
  beep: (n) => tone(520 + n * 46, { dur: 0.11, type: "sine", gain: 0.12 }),
  error: () => { tone(196, { dur: 0.24, type: "sawtooth", gain: 0.09 }); tone(185, { dur: 0.3, type: "sawtooth", gain: 0.09, delay: 0.16 }); },
  safeOpen: () => { tone(98, { dur: 0.5, type: "sine", gain: 0.2, slide: -30 }); noise({ dur: 0.4, gain: 0.07, freq: 700, delay: 0.1 }); },
  gear: () => { for (let i = 0; i < 5; i++) noise({ dur: 0.05, gain: 0.09, freq: 2600, q: 5, delay: i * 0.09 }); },
  chime: () => { for (let i = 0; i < 3; i++) { tone(659, { dur: 1.1, type: "sine", gain: 0.14, delay: i * 0.55 }); tone(1318, { dur: 0.7, type: "sine", gain: 0.05, delay: i * 0.55 }); } },
  purr: () => {
    if (!ensure()) return;
    const t0 = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    o.type = "sawtooth"; o.frequency.value = 52;
    const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 320;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.11, t0 + 0.2);
    g.gain.setValueAtTime(0.11, t0 + 1.1); g.gain.linearRampToValueAtTime(0, t0 + 1.5);
    lfo.frequency.value = 24; lg.gain.value = 0.055;
    lfo.connect(lg).connect(g.gain);
    o.connect(f).connect(g).connect(master); o.start(t0); o.stop(t0 + 1.6); lfo.start(t0); lfo.stop(t0 + 1.6);
  },
  win: () => {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, { dur: 0.55, type: "triangle", gain: 0.14, delay: i * 0.14 }));
    noise({ dur: 0.8, gain: 0.05, freq: 900, delay: 0.1 });
  },
};
