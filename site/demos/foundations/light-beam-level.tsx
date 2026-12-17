"use client";

import { useEffect, useState, type CSSProperties } from "react";

// A simulated voice: phrases with pauses. In your app, your code opens the microphone and
// passes its level here. Aura never opens a microphone.
function voiceAt(t: number) {
  return Math.sin(t * 0.9) > -0.35 ? 0.35 + 0.6 * Math.abs(Math.sin(t * 6.1) * Math.sin(t * 2.3 + 1)) : 0.05;
}

export default function LightBeamLevel() {
  const [level, setLevel] = useState(0);

  useEffect(() => {
    let frame = 0;
    const loop = (ms: number) => {
      setLevel(voiceAt(ms / 1000));
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    // The agent hearing you: the line on the prompt stops sweeping and rises with your voice.
    <div
      data-beam="line"
      data-busy
      style={{ "--aura-level": level.toFixed(2) } as CSSProperties}
      className="aura-beam flex w-full max-w-md items-center rounded-full bg-background px-5 py-3 text-sm text-muted-foreground"
    >
      Listening to you
    </div>
  );
}
