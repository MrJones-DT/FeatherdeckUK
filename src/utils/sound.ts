let audioCtx: AudioContext | null = null;
let muted = false;

export function setSoundMuted(value: boolean): void {
  muted = value;
}

export function isSoundMuted(): boolean {
  return muted;
}

function getContext(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq: number, duration: number, type: OscillatorType, gainPeak: number, delay = 0): void {
  const ctx = getContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio errors in restricted environments
  }
}

export function playCardFlip(): void {
  playTone(320, 0.07, 'triangle', 0.045);
}

export function playCorrect(): void {
  playTone(523.25, 0.14, 'sine', 0.08, 0);
  playTone(659.25, 0.18, 'sine', 0.08, 0.07);
}

export function playWrong(): void {
  playTone(230, 0.13, 'triangle', 0.07, 0);
  playTone(175, 0.18, 'triangle', 0.06, 0.08);
}

export function playComplete(): void {
  playTone(440, 0.14, 'sine', 0.07, 0);
  playTone(554.37, 0.14, 'sine', 0.07, 0.09);
  playTone(659.25, 0.24, 'sine', 0.08, 0.18);
}
