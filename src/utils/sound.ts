let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
    sharedAudioCtx = new AudioCtx();
  }
  return sharedAudioCtx;
}

/**
 * Harus dipanggil langsung di dalam event handler klik/tap pengguna
 * agar browser membuka kunci Web Audio API untuk timer otomatis berikutnya.
 */
export function unlockAudio(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
  } catch {
    // Abaikan jika perangkat tidak mendukung Web Audio
  }
}

function scheduleTone(
  ctx: AudioContext,
  startOffsetSec: number,
  freqHz: number,
  durationSec: number,
  peakGain: number
) {
  const startTime = ctx.currentTime + startOffsetSec;
  const oscPrimary = ctx.createOscillator();
  const oscHarmonic = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscPrimary.type = "triangle";
  oscPrimary.frequency.setValueAtTime(freqHz, startTime);

  oscHarmonic.type = "sine";
  oscHarmonic.frequency.setValueAtTime(freqHz * 2, startTime);

  const subGain = ctx.createGain();
  subGain.gain.setValueAtTime(0.25, startTime);

  gainNode.gain.setValueAtTime(0.0001, startTime);
  gainNode.gain.linearRampToValueAtTime(peakGain, startTime + 0.015);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

  oscPrimary.connect(gainNode);
  oscHarmonic.connect(subGain);
  subGain.connect(gainNode);
  gainNode.connect(ctx.destination);

  oscPrimary.start(startTime);
  oscHarmonic.start(startTime);
  oscPrimary.stop(startTime + durationSec + 0.02);
  oscHarmonic.stop(startTime + durationSec + 0.02);
}

export type CueToneType = "tick" | "go" | "set_logged" | "rest_done";

export async function playCueTone(type: CueToneType): Promise<void> {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (ctx.state === "suspended") {
      await ctx.resume();
    }

    if (type === "tick") {
      scheduleTone(ctx, 0, 680, 0.14, 0.42);
      return;
    }

    if (type === "set_logged") {
      scheduleTone(ctx, 0, 740, 0.09, 0.3);
      return;
    }

    if (type === "go") {
      scheduleTone(ctx, 0, 880, 0.14, 0.5);
      scheduleTone(ctx, 0.12, 1174.66, 0.16, 0.52);
      scheduleTone(ctx, 0.25, 1567.98, 0.34, 0.58);
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate([120]);
      }
      return;
    }

    if (type === "rest_done") {
      scheduleTone(ctx, 0, 880, 0.16, 0.58);
      scheduleTone(ctx, 0.2, 880, 0.16, 0.58);
      scheduleTone(ctx, 0.4, 1318.51, 0.42, 0.65);
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate([200, 90, 220]);
      }
    }
  } catch {
    // Abaikan jika browser tetap memblokir audio sebelum ada interaksi pengguna
  }
}
