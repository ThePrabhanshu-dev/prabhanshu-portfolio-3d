/**
 * Minimal UI sound: short synthesised ticks and tones via Web Audio.
 * Muted until the visitor presses the sound toggle. No audio files.
 */

type SoundName = 'hover' | 'click' | 'open' | 'close' | 'copy' | 'toggleOn' | 'toggleOff';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((fn) => fn());
}

export function subscribeSound(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getSoundEnabled(): boolean {
  return enabled;
}

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function setSoundEnabled(next: boolean): void {
  enabled = next;
  if (next) {
    ensureContext();
    play('toggleOn');
  } else {
    play('toggleOff');
  }
  emit();
}

function tone(
  frequency: number,
  endFrequency: number,
  duration: number,
  type: OscillatorType,
  peak: number,
  delay = 0,
): void {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFrequency), t0 + duration);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

/** Short filtered noise burst for mechanical clicks. */
function clickNoise(duration: number, peak: number, frequency: number): void {
  if (!ctx || !master) return;
  const frames = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / frames) ** 2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = frequency;
  const gain = ctx.createGain();
  gain.gain.value = peak;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start();
}

export function play(name: SoundName): void {
  if (!enabled) return;
  if (!ensureContext()) return;
  switch (name) {
    case 'hover':
      tone(1560, 1480, 0.045, 'sine', 0.018);
      break;
    case 'click':
      tone(720, 420, 0.07, 'triangle', 0.05);
      clickNoise(0.03, 0.035, 2400);
      break;
    case 'open':
      tone(392, 392, 0.09, 'triangle', 0.045);
      tone(587, 587, 0.12, 'triangle', 0.04, 0.06);
      break;
    case 'close':
      tone(587, 587, 0.07, 'triangle', 0.04);
      tone(392, 392, 0.1, 'triangle', 0.04, 0.05);
      break;
    case 'copy':
      tone(880, 880, 0.06, 'sine', 0.045);
      tone(1320, 1320, 0.09, 'sine', 0.04, 0.06);
      break;
    case 'toggleOn':
      tone(440, 880, 0.1, 'sine', 0.04);
      break;
    case 'toggleOff':
      tone(660, 330, 0.1, 'sine', 0.035);
      break;
  }
}
