"use client";

import { listening } from "@oona/aura/actions/listening";
import { recording } from "@oona/aura/actions/recording";
import { speaking } from "@oona/aura/actions/speaking";
import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [listening, speaking, recording] as const;

// One level, three actions. `null` hands the level back to the agent, which simulates a voice.
export default function ActionsLevel() {
  const [level, setLevel] = useState(0.3);
  const [simulated, setSimulated] = useState(false);
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-8">
      <div className="flex flex-wrap items-end justify-center gap-x-10 gap-y-6">
        {ACTIONS.map(({ name }) => (
          <figure key={name} className="flex flex-col items-center gap-3">
            <AuraAgent size={88} actions={ACTIONS} action={name} level={simulated ? null : level} />
            <figcaption className="font-mono text-[13px] text-muted-foreground">{name}</figcaption>
          </figure>
        ))}
      </div>
      <div className="flex w-full max-w-xs flex-col gap-4">
        <div className="flex items-center gap-3">
          <Slider value={[level]} min={0} max={1} step={0.01} disabled={simulated} onValueChange={([value]) => setLevel(value)} aria-label="Level" />
          <span className="aura-num w-10 text-right text-sm">{simulated ? "auto" : level.toFixed(2)}</span>
        </div>
        <label className="flex items-center gap-2.5 text-sm">
          <Switch checked={simulated} onCheckedChange={setSimulated} />
          Simulate a voice (level is null)
        </label>
      </div>
    </div>
  );
}
