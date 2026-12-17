"use client";

import { listening, speaking } from "@oona/aura/actions/ring";
import { lines } from "@oona/aura/bodies/lines";
import { glow } from "@oona/aura/paints/glow";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";
import { demoVoice, useLevel, type LevelSource } from "./voice-level";

const ACTIONS = [listening, speaking] as const;
const GLOW = glow();

type Turn = "off" | "listening" | "speaking";
const NEXT: Record<Turn, Turn> = { off: "listening", listening: "speaking", speaking: "off" };
const BUTTON: Record<Turn, string> = { off: "Start", listening: "Orbi's turn", speaking: "End" };

// A whole screen for voice. aura-media keeps it dark in both themes, so the agent, lit with
// the glow paint and its bloom, is the one lit thing. It rests as a globe while voice is off.
export default function VoiceFullScreen() {
  const [turn, setTurn] = useState<Turn>("off");
  const [voice, setVoice] = useState<LevelSource | null>(null);
  const level = useLevel(voice);

  function next() {
    const upcoming = NEXT[turn];
    setTurn(upcoming);
    setVoice(upcoming === "off" ? null : () => demoVoice(upcoming === "speaking" ? 2 : 1));
  }

  return (
    <div className="aura-media flex min-h-[420px] w-full flex-col items-center justify-between gap-6 rounded-[28px] bg-background p-8">
      <p className="aura-label" role="status">
        {turn === "off" ? "Voice is off" : turn === "listening" ? "Listening" : "Speaking"}
      </p>
      <AuraAgent
        size={200}
        body={lines}
        lines={4}
        actions={ACTIONS}
        action={turn === "off" ? "resting" : turn}
        level={voice ? level : 0}
        paint={GLOW}
        bloom
      />
      <Button variant="secondary" className="h-11 rounded-full px-6" onClick={next}>
        {BUTTON[turn]}
      </Button>
    </div>
  );
}
