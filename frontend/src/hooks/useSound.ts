"use client";

import { useCallback, useRef, useState } from "react";

type SoundName = "beep" | "shutter" | "advance" | "print";

/**
 * Tiny synthesized SFX engine so the app has real audio feedback without
 * shipping binary asset files. Each sound is a short envelope-shaped tone
 * or noise burst built with the Web Audio API.
 */
export function useSound() {
  const ctxRef = useRef<AudioContext | null>(null);
  const [muted, setMuted] = useState(false);

  const getCtx = useCallback(() => {
    if (!ctxRef.current) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctxRef.current = new Ctx();
    }
    return ctxRef.current;
  }, []);

  const play = useCallback(
    (name: SoundName) => {
      if (muted) return;
      try {
        const ctx = getCtx();
        const now = ctx.currentTime;

        if (name === "beep") {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.value = 880;
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(0.2, now + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.16);
        } else if (name === "shutter") {
          const bufferSize = ctx.sampleRate * 0.12;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.15));
          }
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          const gain = ctx.createGain();
          gain.gain.value = 0.5;
          noise.connect(gain).connect(ctx.destination);
          noise.start(now);
        } else if (name === "advance") {
          for (let i = 0; i < 4; i++) {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "square";
            osc.frequency.value = 220 + i * 12;
            const t = now + i * 0.05;
            gain.gain.setValueAtTime(0.06, t);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
            osc.connect(gain).connect(ctx.destination);
            osc.start(t);
            osc.stop(t + 0.05);
          }
        } else if (name === "print") {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(140, now);
          osc.frequency.linearRampToValueAtTime(90, now + 0.8);
          gain.gain.setValueAtTime(0.05, now);
          gain.gain.linearRampToValueAtTime(0.0001, now + 0.8);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.8);
        }
      } catch {
        // audio unsupported / blocked by autoplay policy -- fail silently
      }
    },
    [getCtx, muted]
  );

  const toggleMute = useCallback(() => setMuted((m) => !m), []);

  return { play, muted, toggleMute };
}
