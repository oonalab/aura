"use client";

import { speaking } from "@oona/aura/actions/speaking";
import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [speaking] as const;

// In an app the level comes from your audio: an AnalyserNode's loudness, 0 to 1, each frame.
// Without a level, actions that react to one simulate it.
export default function Level() {
  const [level, setLevel] = useState(0.4);
  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-6">
      <AuraAgent size={120} actions={ACTIONS} action="speaking" level={level} />
      <Slider value={[level]} min={0} max={1} step={0.01} onValueChange={([value]) => setLevel(value)} aria-label="Voice level" />
    </div>
  );
}
