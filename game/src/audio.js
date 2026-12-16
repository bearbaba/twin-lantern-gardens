// Tiny WebAudio synth: every sound is generated, no audio files to load.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, length, type = "sine", gain = 0.16) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

// A find rings brighter as the streak grows.
export function playFind(streak) {
  const base = 660 * Math.pow(1.059, Math.min(streak, 8));
  tone(base, 0, 0.18, "sine", 0.2);
  tone(base * 1.5, 0.07, 0.24, "sine", 0.16);
  tone(base * 2, 0.14, 0.3, "triangle", 0.1);
}

export function playWrong() {
  tone(180, 0, 0.22, "sawtooth", 0.08);
  tone(140, 0.05, 0.26, "sawtooth", 0.07);
}

export function playHint() {
  tone(1180, 0, 0.16, "sine", 0.12);
  tone(1560, 0.09, 0.22, "sine", 0.1);
}

export function playTick() { tone(980, 0, 0.07, "square", 0.045); }

export function playClear() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.34, "triangle", 0.16));
}

export function playTimeUp() {
  [440, 349, 262].forEach((f, i) => tone(f, i * 0.18, 0.4, "triangle", 0.14));
}

export function playClick() { tone(720, 0, 0.06, "triangle", 0.07); }
