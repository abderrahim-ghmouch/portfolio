const STORAGE_KEY = "portfolio-sound-muted";
const BUZZ_COOLDOWN_MS = 2000;

let muted = false;
let hasInteracted = false;
let lastBuzzAt = 0;
let buzzCtx: AudioContext | null = null;
const listeners = new Set<(value: boolean) => void>();

if (typeof window !== "undefined") {
  try {
    muted = localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    muted = false;
  }

  const markInteracted = () => {
    hasInteracted = true;
    window.removeEventListener("pointerdown", markInteracted);
    window.removeEventListener("keydown", markInteracted);
  };
  window.addEventListener("pointerdown", markInteracted, { passive: true });
  window.addEventListener("keydown", markInteracted, { passive: true });
}

export function isMuted(): boolean {
  return muted;
}

export function subscribeMute(listener: (value: boolean) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function toggleMute(): boolean {
  muted = !muted;
  try {
    localStorage.setItem(STORAGE_KEY, String(muted));
  } catch {
    // Ignore storage errors
  }
  listeners.forEach((fn) => fn(muted));
  return muted;
}

export function isSoundAllowed(): boolean {
  if (typeof window === "undefined") return false;
  if (muted) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return false;
  }
  return true;
}

export function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  if (!buzzCtx) {
    buzzCtx = new AudioCtx();
  }
  if (buzzCtx.state === "suspended") {
    buzzCtx.resume().catch(() => {});
  }
  return buzzCtx;
}

export function playNeonBuzz(): void {
  if (!isSoundAllowed()) return;
  if (!hasInteracted) return;

  const nowMs = performance.now();
  if (nowMs - lastBuzzAt < BUZZ_COOLDOWN_MS) return;
  lastBuzzAt = nowMs;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!buzzCtx) {
      buzzCtx = new AudioCtx();
    }
    const ctx = buzzCtx;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const start = ctx.currentTime;
    const duration = 0.4;

    // Quiet 120Hz ballast hum
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(120, start);

    const oscFilter = ctx.createBiquadFilter();
    oscFilter.type = "bandpass";
    oscFilter.frequency.setValueAtTime(240, start);
    oscFilter.Q.setValueAtTime(2.5, start);

    // Subtle electric hiss/buzz noise
    const bufLen = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.setValueAtTime(1600, start);
    noiseFilter.Q.setValueAtTime(1.8, start);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, start);
    masterGain.gain.linearRampToValueAtTime(0.022, start + 0.03);
    masterGain.gain.linearRampToValueAtTime(0.008, start + 0.11);
    masterGain.gain.linearRampToValueAtTime(0.024, start + 0.19);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    const oscGain = ctx.createGain();
    oscGain.gain.value = 0.5;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.5;

    osc.connect(oscFilter);
    oscFilter.connect(oscGain);
    oscGain.connect(masterGain);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(masterGain);

    masterGain.connect(ctx.destination);

    osc.start(start);
    noise.start(start);
    osc.stop(start + duration);
    noise.stop(start + duration);
  } catch {
    // Ignore audio errors if blocked
  }
}

let lastThunderAt = 0;

export function playThunder(intensity = 1): void {
  if (!isSoundAllowed()) return;

  const nowMs = performance.now();
  if (nowMs - lastThunderAt < 180) return;
  lastThunderAt = nowMs;

  const gainScale = Math.max(0.25, Math.min(1.2, intensity));

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!buzzCtx) {
      buzzCtx = new AudioCtx();
    }
    const ctx = buzzCtx;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const start = ctx.currentTime;
    const duration = 2.1;

    // 1. Sharp lightning crack (short filtered noise burst)
    const crackLen = Math.floor(ctx.sampleRate * 0.24);
    const crackBuffer = ctx.createBuffer(1, crackLen, ctx.sampleRate);
    const crackData = crackBuffer.getChannelData(0);
    for (let i = 0; i < crackLen; i++) {
      crackData[i] =
        (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.045));
    }
    const crackSource = ctx.createBufferSource();
    crackSource.buffer = crackBuffer;

    const crackFilter = ctx.createBiquadFilter();
    crackFilter.type = "bandpass";
    crackFilter.frequency.setValueAtTime(1400, start);
    crackFilter.frequency.exponentialRampToValueAtTime(220, start + 0.22);
    crackFilter.Q.setValueAtTime(0.8, start);

    const crackGain = ctx.createGain();
    crackGain.gain.setValueAtTime(0.32 * gainScale, start);
    crackGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);

    crackSource.connect(crackFilter);
    crackFilter.connect(crackGain);
    crackGain.connect(ctx.destination);

    // 2. Deep rolling thunder rumble (brown-ish lowpass noise)
    const rumbleLen = Math.floor(ctx.sampleRate * duration);
    const rumbleBuffer = ctx.createBuffer(1, rumbleLen, ctx.sampleRate);
    const rumbleData = rumbleBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < rumbleLen; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.06 * white) / 1.06;
      rumbleData[i] = lastOut * 3.2;
    }
    const rumbleSource = ctx.createBufferSource();
    rumbleSource.buffer = rumbleBuffer;

    const rumbleFilter = ctx.createBiquadFilter();
    rumbleFilter.type = "lowpass";
    rumbleFilter.frequency.setValueAtTime(240, start);
    rumbleFilter.frequency.exponentialRampToValueAtTime(75, start + duration);

    const rumbleGain = ctx.createGain();
    rumbleGain.gain.setValueAtTime(0.001, start);
    rumbleGain.gain.linearRampToValueAtTime(0.36 * gainScale, start + 0.06);
    rumbleGain.gain.linearRampToValueAtTime(0.18 * gainScale, start + 0.36);
    rumbleGain.gain.linearRampToValueAtTime(0.28 * gainScale, start + 0.62);
    rumbleGain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    rumbleSource.connect(rumbleFilter);
    rumbleFilter.connect(rumbleGain);
    rumbleGain.connect(ctx.destination);

    // 3. Sub-bass boom punch
    const sub = ctx.createOscillator();
    sub.type = "sine";
    sub.frequency.setValueAtTime(78, start);
    sub.frequency.exponentialRampToValueAtTime(28, start + 0.55);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.26 * gainScale, start);
    subGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.6);

    sub.connect(subGain);
    subGain.connect(ctx.destination);

    crackSource.start(start);
    rumbleSource.start(start);
    sub.start(start);
    crackSource.stop(start + 0.25);
    rumbleSource.stop(start + duration);
    sub.stop(start + 0.62);
  } catch {
    // Ignore audio errors if blocked
  }
}

let lastMetalAt = 0;

export function playMetalClink(): void {
  if (!isSoundAllowed()) return;

  const nowMs = performance.now();
  if (nowMs - lastMetalAt < 90) return;
  lastMetalAt = nowMs;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!buzzCtx) {
      buzzCtx = new AudioCtx();
    }
    const ctx = buzzCtx;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const start = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.24, start);
    master.connect(ctx.destination);

    // 1. Sharp metallic strike transient (short filtered noise)
    const hitLen = Math.floor(ctx.sampleRate * 0.045);
    const hitBuffer = ctx.createBuffer(1, hitLen, ctx.sampleRate);
    const hitData = hitBuffer.getChannelData(0);
    for (let i = 0; i < hitLen; i++) {
      hitData[i] =
        (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.008));
    }
    const hitSource = ctx.createBufferSource();
    hitSource.buffer = hitBuffer;

    const hitFilter = ctx.createBiquadFilter();
    hitFilter.type = "bandpass";
    hitFilter.frequency.setValueAtTime(3400, start);
    hitFilter.Q.setValueAtTime(2.8, start);

    const hitGain = ctx.createGain();
    hitGain.gain.setValueAtTime(0.65, start);
    hitGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.045);

    hitSource.connect(hitFilter);
    hitFilter.connect(hitGain);
    hitGain.connect(master);
    hitSource.start(start);
    hitSource.stop(start + 0.05);

    // 2. Inharmonic metallic ring partials (steel plaque / chime overtones)
    const partials: Array<{ freq: number; gain: number; decay: number }> = [
      { freq: 690, gain: 0.42, decay: 0.36 },
      { freq: 1475, gain: 0.3, decay: 0.28 },
      { freq: 2380, gain: 0.22, decay: 0.22 },
      { freq: 3820, gain: 0.14, decay: 0.16 },
    ];

    for (const p of partials) {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(p.freq, start);
      osc.frequency.exponentialRampToValueAtTime(
        p.freq * 0.988,
        start + p.decay,
      );

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(p.gain, start + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, start + p.decay);

      osc.connect(g);
      g.connect(master);
      osc.start(start);
      osc.stop(start + p.decay + 0.02);
    }
  } catch {
    // Ignore audio errors if blocked
  }
}

let activeElectricNodes: {
  ctx: AudioContext;
  master: GainNode;
  oscillators: OscillatorNode[];
  noise: AudioBufferSourceNode;
} | null = null;

export function stopElectricVibration(): void {
  const active = activeElectricNodes;
  if (!active) return;
  activeElectricNodes = null;

  try {
    const now = active.ctx.currentTime;
    active.master.gain.cancelScheduledValues(now);
    active.master.gain.setValueAtTime(
      Math.max(0.0001, active.master.gain.value),
      now,
    );
    active.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    const stopAt = now + 0.09;
    active.oscillators.forEach((osc) => {
      try {
        osc.stop(stopAt);
      } catch {
        // Ignore already-stopped nodes
      }
    });
    try {
      active.noise.stop(stopAt);
    } catch {
      // Ignore already-stopped nodes
    }
  } catch {
    // Ignore audio cleanup errors
  }
}

export function startElectricVibration(): void {
  if (!isSoundAllowed()) return;
  if (!hasInteracted) return;
  if (activeElectricNodes) return;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!buzzCtx) {
      buzzCtx = new AudioCtx();
    }
    const ctx = buzzCtx;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const start = ctx.currentTime;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, start);
    master.gain.linearRampToValueAtTime(0.09, start + 0.06);
    master.connect(ctx.destination);

    // 1. Continuous vibrating 60Hz/121.5Hz electric hum with 28Hz LFO tremor
    const hum1 = ctx.createOscillator();
    hum1.type = 'sawtooth';
    hum1.frequency.setValueAtTime(60, start);

    const hum2 = ctx.createOscillator();
    hum2.type = 'triangle';
    hum2.frequency.setValueAtTime(121.5, start);

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(28, start);

    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(6.5, start);
    lfo.connect(lfoGain);
    lfoGain.connect(hum2.frequency);

    const humFilter = ctx.createBiquadFilter();
    humFilter.type = 'bandpass';
    humFilter.frequency.setValueAtTime(280, start);
    humFilter.Q.setValueAtTime(2.0, start);

    const humGain = ctx.createGain();
    humGain.gain.value = 0.55;

    hum1.connect(humFilter);
    hum2.connect(humFilter);
    humFilter.connect(humGain);
    humGain.connect(master);

    // 2. Looping high-voltage crackle/sizzle texture
    const loopLen = Math.floor(ctx.sampleRate * 0.6);
    const buffer = ctx.createBuffer(1, loopLen, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < loopLen; i++) {
      const spike = Math.random() > 0.96 ? 1.8 : 0.45;
      data[i] = (Math.random() * 2 - 1) * spike;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(1950, start);
    noiseFilter.Q.setValueAtTime(2.2, start);

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.35;

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(master);

    hum1.start(start);
    hum2.start(start);
    lfo.start(start);
    noise.start(start);

    activeElectricNodes = {
      ctx,
      master,
      oscillators: [hum1, hum2, lfo],
      noise,
    };
  } catch {
    // Ignore audio errors if blocked
  }
}
