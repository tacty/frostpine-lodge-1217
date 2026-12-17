// Frostpine Lodge — tiny WebAudio synth: sleigh bells for a find, a soft
// wooden thud for a miss, a harp arpeggio for the win. No audio files.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type, gain) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ac.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.02);
}

export function playFindSound(streak) {
  const base = 880 * Math.pow(1.059, Math.min(streak, 8));
  tone(base, 0, 0.35, 'sine', 0.16);
  tone(base * 1.5, 0.06, 0.4, 'sine', 0.13);
  tone(base * 2, 0.12, 0.5, 'triangle', 0.1);
}

export function playMissSound() {
  tone(140, 0, 0.22, 'triangle', 0.2);
  tone(96, 0.02, 0.28, 'sine', 0.18);
}

export function playHintSound() {
  tone(1318, 0, 0.3, 'sine', 0.1);
  tone(1760, 0.1, 0.42, 'sine', 0.09);
}

export function playWinFanfare() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.13, 0.65, 'triangle', 0.15));
  tone(1568, 0.72, 0.9, 'sine', 0.12);
}

export function playLoseSound() {
  [392, 370, 349, 311].forEach((f, i) => tone(f, i * 0.18, 0.5, 'triangle', 0.13));
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
