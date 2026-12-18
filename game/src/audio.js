// Procedural Web Audio SFX: card swishes, flips, wins and stings. No files.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.16, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function swish(dur = 0.16, gain = 0.1) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(900, ac.currentTime);
  filter.frequency.exponentialRampToValueAtTime(2600, ac.currentTime + dur);
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

export const sfx = {
  deal() { swish(0.12, 0.07); },
  play() { swish(0.18, 0.13); tone(320, 0.1, 'triangle', 0.08, 520); },
  flip() { swish(0.1, 0.08); tone(660, 0.08, 'triangle', 0.07, 880); },
  select() { tone(740, 0.06, 'sine', 0.06); },
  denied() { tone(180, 0.16, 'square', 0.05, 130); },
  winTrick(streak = 1) {
    const base = 523 * Math.pow(1.059, Math.min(6, streak));
    tone(base, 0.14, 'triangle', 0.14);
    tone(base * 1.25, 0.16, 'triangle', 0.14, null, 0.07);
    tone(base * 1.5, 0.24, 'triangle', 0.16, null, 0.14);
  },
  loseTrick() { tone(330, 0.2, 'sawtooth', 0.06, 196); tone(196, 0.28, 'triangle', 0.1, 147, 0.1); },
  hurt() { tone(140, 0.22, 'sawtooth', 0.1, 80); },
  roundWin() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.26, 'triangle', 0.15, null, i * 0.11)); },
  champion() { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.34, 'triangle', 0.16, null, i * 0.13)); },
  gameOver() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.36, 'triangle', 0.13, null, i * 0.17)); },
};
