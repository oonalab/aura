"use client";

import { useEffect, useState } from "react";

/** Something that says how loud it is right now, from 0 to 1. */
export type LevelSource = () => number;

/**
 * A demo voice: a made-up loudness envelope with syllables, words and pauses. It is not
 * audio and nothing is recorded. It stands in for a real level so the page works without a
 * microphone. `seed` gives each speaker a different rhythm.
 */
export function demoVoice(seed = 1): LevelSource {
  const start = performance.now();
  return () => {
    const t = (performance.now() - start) / 1000;
    const syllables = 0.5 + 0.5 * Math.sin(t * (11 + seed) + Math.sin(t * 3.1 * seed));
    const words = Math.max(0, Math.sin(t * 2.4 + seed) + 0.35);
    return Math.min(1, syllables * words * (0.75 + 0.25 * Math.sin(t * 0.9 + seed)));
  };
}

/** An open microphone: `read` gives its level, `close` stops it and lets the device go. */
export interface Microphone {
  read: LevelSource;
  close(): void;
}

/**
 * Ask for the microphone and measure its loudness with an analyser. Throws when there is no
 * microphone, or when the person says no: catch it and fall back.
 */
export async function openMicrophone(): Promise<Microphone> {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error("This browser cannot record audio.");
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const context = new AudioContext();
  const analyser = context.createAnalyser();
  analyser.fftSize = 512;
  context.createMediaStreamSource(stream).connect(analyser);
  const samples = new Float32Array(analyser.fftSize);
  let smooth = 0;
  return {
    read() {
      analyser.getFloatTimeDomainData(samples);
      const rms = Math.sqrt(samples.reduce((sum, s) => sum + s * s, 0) / samples.length);
      // Speech sits around 0.02 to 0.2 RMS; stretch it to 0 to 1 and smooth it a little.
      smooth += (Math.min(1, rms * 6) - smooth) * 0.35;
      return smooth;
    },
    close() {
      stream.getTracks().forEach((track) => track.stop());
      void context.close();
    },
  };
}

/** Read a level source once a frame. Returns 0 while `source` is null. */
export function useLevel(source: LevelSource | null): number {
  const [level, setLevel] = useState(0);
  useEffect(() => {
    if (!source) {
      setLevel(0);
      return;
    }
    let frame = requestAnimationFrame(function tick() {
      // Two decimals is plenty, and lets React skip frames where nothing changed.
      setLevel(Math.round(source() * 100) / 100);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [source]);
  return level;
}
