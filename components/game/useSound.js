"use client";
/**
 * components/game/useSound.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Web Audio API sound effects — no audio files required.
 * All sounds are synthesised programmatically.
 * Muted by default. Returns { play, muted, toggleMute }.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import { useRef, useState, useCallback, useEffect } from "react";

export function useSound() {
  const ctxRef  = useRef(null);
  const [muted, setMuted] = useState(true); // muted by default

  // Lazily create AudioContext on first user interaction
  function getCtx() {
    if (!ctxRef.current) {
      try { ctxRef.current = new (window.AudioContext || window.webkitAudioContext)(); } catch {}
    }
    if (ctxRef.current?.state === "suspended") {
      ctxRef.current.resume();
    }
    return ctxRef.current;
  }

  const play = useCallback((sound) => {
    if (muted) return;
    const ctx = getCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    switch (sound) {
      case "dice":
        // Short percussive tick
        osc.type = "square";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.08);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now); osc.stop(now + 0.1);
        break;

      case "ladder":
        // Ascending cheerful tone
        osc.type = "sine";
        [261, 329, 392, 523].forEach((freq, i) => {
          const o2  = ctx.createOscillator();
          const g2  = ctx.createGain();
          o2.connect(g2); g2.connect(ctx.destination);
          o2.type = "sine";
          o2.frequency.setValueAtTime(freq, now + i * 0.09);
          g2.gain.setValueAtTime(0.12, now + i * 0.09);
          g2.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.15);
          o2.start(now + i * 0.09); o2.stop(now + i * 0.09 + 0.2);
        });
        return; // skip default osc

      case "snake":
        // Descending menacing tone
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.5);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.start(now); osc.stop(now + 0.5);
        break;

      case "win":
        // Fanfare — C major arpeggio up then chord
        [261, 329, 392, 523, 659].forEach((freq, i) => {
          const o2 = ctx.createOscillator();
          const g2 = ctx.createGain();
          o2.connect(g2); g2.connect(ctx.destination);
          o2.type = "sine";
          o2.frequency.setValueAtTime(freq, now + i * 0.1);
          g2.gain.setValueAtTime(0.14, now + i * 0.1);
          g2.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.3);
          o2.start(now + i * 0.1); o2.stop(now + i * 0.1 + 0.4);
        });
        return;

      case "chaos":
        // Wobbly strange tone
        osc.type = "triangle";
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.setValueAtTime(600, now + 0.1);
        osc.frequency.setValueAtTime(150, now + 0.2);
        osc.frequency.setValueAtTime(400, now + 0.3);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.start(now); osc.stop(now + 0.4);
        break;

      default: return;
    }
    osc.start?.(now); osc.stop?.(now + 0.5);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [muted]);

  const toggleMute = useCallback(() => setMuted((m) => !m), []);

  return { play, muted, toggleMute };
}
