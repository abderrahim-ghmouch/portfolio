import { Howl } from 'howler';
import { isSoundAllowed } from './soundManager';

function encodeWavBase64(samples: Float32Array, sampleRate: number): string {
  const numSamples = samples.length;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

function createStickSamples(sampleRate = 22050): Float32Array {
  const duration = 0.14;
  const length = Math.floor(sampleRate * duration);
  const out = new Float32Array(length);
  let prev = 0;

  for (let i = 0; i < length; i++) {
    const t = i / sampleRate;
    // Soft paper slap transient + subtle adhesive press
    const slapEnv = Math.exp(-t * 58) * Math.min(1, t * 420);
    const bodyEnv = Math.exp(-t * 28) * Math.sin(2 * Math.PI * (185 - t * 650) * t);
    const noise = Math.random() * 2 - 1;
    // Simple low-pass smoothing for warm paper feel
    const filtered = prev * 0.55 + noise * 0.45;
    prev = filtered;
    out[i] = filtered * slapEnv * 0.65 + bodyEnv * 0.35;
  }

  return out;
}

function createPeelSamples(sampleRate = 22050): Float32Array {
  const duration = 0.22;
  const length = Math.floor(sampleRate * duration);
  const out = new Float32Array(length);
  let lp = 0;

  for (let i = 0; i < length; i++) {
    const t = i / sampleRate;
    const norm = t / duration;
    const env = Math.sin(norm * Math.PI) * (0.45 + 0.55 * Math.exp(-Math.pow((norm - 0.35) * 4, 2)));
    const white = Math.random() * 2 - 1;
    // High-band crinkle
    lp = lp * 0.72 + white * 0.28;
    const hp = white - lp;
    const crackle = Math.random() > 0.96 ? (Math.random() * 2 - 1) * 0.6 : 0;
    out[i] = (hp * 0.42 + crackle * 0.35) * env;
  }

  return out;
}

let stickHowl: Howl | null = null;
let peelHowl: Howl | null = null;

export function playPaperStick() {
  if (!isSoundAllowed()) return;
  try {
    if (!stickHowl) {
      stickHowl = new Howl({
        src: [encodeWavBase64(createStickSamples(), 22050)],
        format: ['wav'],
        volume: 0.38,
      });
    }
    stickHowl.play();
  } catch {
    // Ignore audio errors if blocked
  }
}

export function playPaperPeel() {
  if (!isSoundAllowed()) return;
  try {
    if (!peelHowl) {
      peelHowl = new Howl({
        src: [encodeWavBase64(createPeelSamples(), 22050)],
        format: ['wav'],
        volume: 0.28,
      });
    }
    peelHowl.play();
  } catch {
    // Ignore audio errors if blocked
  }
}
