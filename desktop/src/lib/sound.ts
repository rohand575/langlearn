// Lightweight synthesized sound effects via the Web Audio API — no asset files.

let ctx: AudioContext | null = null;
let enabled = true;

export function setSoundEnabled(v: boolean) {
  enabled = v;
}

function audio(): AudioContext | null {
  if (!enabled) return null;
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctor = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'triangle', gain = 0.18) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  tap() {
    tone(420, 0, 0.06, 'sine', 0.08);
  },
  select() {
    tone(540, 0, 0.07, 'sine', 0.1);
  },
  correct() {
    tone(659.25, 0, 0.12, 'triangle', 0.16); // E5
    tone(987.77, 0.08, 0.18, 'triangle', 0.16); // B5
  },
  wrong() {
    tone(196, 0, 0.18, 'sawtooth', 0.12); // G3
    tone(185, 0.02, 0.2, 'sawtooth', 0.1);
  },
  complete() {
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C E G C
    notes.forEach((n, i) => tone(n, i * 0.1, 0.28, 'triangle', 0.18));
  },
  levelUp() {
    const notes = [523.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => tone(n, i * 0.08, 0.3, 'sine', 0.16));
  },
  streak() {
    tone(880, 0, 0.1, 'triangle', 0.16);
    tone(1174.7, 0.09, 0.2, 'triangle', 0.16);
  },
};
