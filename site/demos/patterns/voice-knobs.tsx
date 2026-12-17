"use client";

import { speaking } from "@oona/aura/actions/ring";
import { lines as linesBody } from "@oona/aura/bodies/lines";
import { glow } from "@oona/aura/paints/glow";
import { useState, type CSSProperties } from "react";
import { Slider } from "@/components/ui/slider";
import { AuraAgent } from "@/lib/aura/agent";
import { demoVoice, useLevel } from "./voice-level";

const ACTIONS = [speaking] as const;
const GLOW = glow();

// The ring has no options of its own: the agent's lines and fluid, and the bloom dial.
export default function VoiceKnobs() {
  const [voice] = useState(() => demoVoice(2));
  const level = useLevel(voice);
  const [lines, setLines] = useState(4);
  const [fluid, setFluid] = useState(0.4);
  const [bloom, setBloom] = useState(0.6);
  const knobs: [string, number, number, number, number, (v: number) => void][] = [
    ["Lines", lines, 1, 6, 1, setLines],
    ["Fluid", fluid, 0, 1, 0.05, setFluid],
    ["Bloom", bloom, 0, 1, 0.05, setBloom],
  ];
  return (
    <div className="aura-media flex w-full max-w-xl flex-col items-center gap-6 rounded-[28px] bg-background p-6 sm:flex-row">
      {/* --aura-bloom is the light dial; the halo's strength follows it. */}
      <div style={{ "--aura-bloom": bloom } as CSSProperties}>
        <AuraAgent size={160} body={linesBody} lines={lines} fluid={fluid} actions={ACTIONS} action="speaking" level={level} paint={GLOW} bloom />
      </div>
      <div className="flex w-full flex-col gap-5">
        {knobs.map(([name, value, min, max, step, set]) => (
          <div key={name} className="flex flex-col gap-2">
            <span className="flex justify-between text-sm">
              {name}
              <span className="aura-num text-muted-foreground">{step < 1 ? value.toFixed(2) : value}</span>
            </span>
            <Slider aria-label={name} min={min} max={max} step={step} value={[value]} onValueChange={([v]) => set(v)} />
          </div>
        ))}
      </div>
    </div>
  );
}
