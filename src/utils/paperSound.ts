import { getAudioContext, isSoundAllowed } from "./soundManager";

const SAMPLE_RATE = 22050;

let stickBuffer: AudioBuffer | null = null;
let peelBuffer: AudioBuffer | null = null;

function buildStickBuffer(ctx: AudioContext): AudioBuffer {
  const duration = 0.14;
  const length = Math.floor(SAMPLE_RATE * duration);
  const buffer = ctx.createBuffer(1, length, SAMPLE_RATE);
  const out = buffer.getChannelData(0);
  let prev = 0;

  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    // Soft paper slap transient + subtle adhesive press
    const slapEnv = Math.exp(-t * 58) * Math.min(1, t * 420);
    const bodyEnv =
      Math.exp(-t * 28) * Math.sin(2 * Math.PI * (185 - t * 650) * t);
    const noise = Math.random() * 2 - 1;
    // Simple low-pass smoothing for warm paper feel
    const filtered = prev * 0.55 + noise * 0.45;
    prev = filtered;
    out[i] = filtered * slapEnv * 0.65 + bodyEnv * 0.35;
  }

  return buffer;
}

function buildPeelBuffer(ctx: AudioContext): AudioBuffer {
  const duration = 0.22;
  const length = Math.floor(SAMPLE_RATE * duration);
  const buffer = ctx.createBuffer(1, length, SAMPLE_RATE);
  const out = buffer.getChannelData(0);
  let lp = 0;

  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    const norm = t / duration;
    const env =
      Math.sin(norm * Math.PI) *
      (0.45 + 0.55 * Math.exp(-Math.pow((norm - 0.35) * 4, 2)));
    const white = Math.random() * 2 - 1;
    // High-band crinkle
    lp = lp * 0.72 + white * 0.28;
    const hp = white - lp;
    const crackle = Math.random() > 0.96 ? (Math.random() * 2 - 1) * 0.6 : 0;
    out[i] = (hp * 0.42 + crackle * 0.35) * env;
  }

  return buffer;
}

function playBuffer(buffer: AudioBuffer, ctx: AudioContext, volume: number) {
  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const gain = ctx.createGain();
  gain.gain.value = volume;

  source.connect(gain);
  gain.connect(ctx.destination);
  source.start();
}

export function playPaperStick() {
  if (!isSoundAllowed()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (!stickBuffer) {
      stickBuffer = buildStickBuffer(ctx);
    }
    playBuffer(stickBuffer, ctx, 0.38);
  } catch {
    // Ignore audio errors if blocked
  }
}

export function playPaperPeel() {
  if (!isSoundAllowed()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (!peelBuffer) {
      peelBuffer = buildPeelBuffer(ctx);
    }
    playBuffer(peelBuffer, ctx, 0.28);
  } catch {
    // Ignore audio errors if blocked
  }
}
