"use client";

import { listening, speaking } from "@oona/aura/actions/ring";
import { lines } from "@oona/aura/bodies/lines";
import { useEffect, useState } from "react";
import { AuraAgent } from "@/lib/aura/agent";

// The ring-shaped actions: voice mode is the agent wearing the ring.
const ACTIONS = [listening, speaking] as const;

// In a real app the level comes from your audio. Here a wave stands in for a voice.
export default function BuildVoice() {
  const [action, setAction] = useState<"listening" | "speaking">("listening");
  const [level, setLevel] = useState(0);

  useEffect(() => {
    let frame = 0;
    const tick = (t: number) => {
      setLevel(Math.max(0, Math.sin(t / 180) * Math.sin(t / 530)));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const turn = setInterval(() => setAction((a) => (a === "listening" ? "speaking" : "listening")), 3200);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(turn);
    };
  }, []);

  return (
    <div className="flex flex-col items-center gap-5">
      <AuraAgent size={120} body={lines} lines={4} actions={ACTIONS} action={action} level={level} />
      <p className="aura-label" aria-live="polite">
        {action === "listening" ? "Listening" : "Speaking"}
      </p>
    </div>
  );
}
