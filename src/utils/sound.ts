import { state } from "./store";

/** 轻量 WebAudio 合成音效：不依赖任何音频文件，离线可用 */
let ctx: AudioContext | null = null;

function ensureCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, duration: number, type: OscillatorType, volume: number, delay = 0, slideTo?: number): void {
  const audio = ensureCtx();
  if (!audio) return;
  const start = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export const sfx = {
  click(): void {
    if (!state.sound) return;
    tone(620, 0.045, "square", 0.018);
  },
  hover(): void {
    if (!state.sound) return;
    tone(880, 0.025, "sine", 0.01);
  },
  copy(): void {
    if (!state.sound) return;
    tone(660, 0.07, "triangle", 0.04);
    tone(990, 0.09, "triangle", 0.04, 0.055);
  },
  star(): void {
    if (!state.sound) return;
    tone(784, 0.06, "sine", 0.035);
    tone(1175, 0.1, "sine", 0.035, 0.05);
  },
  open(): void {
    if (!state.sound) return;
    tone(392, 0.06, "sine", 0.03, 0, 784);
  },
  error(): void {
    if (!state.sound) return;
    tone(180, 0.14, "sawtooth", 0.03, 0, 120);
  },
};
