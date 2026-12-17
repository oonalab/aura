"use client";

import type { Action } from "@oona/aura/agent";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";

/** Each line becomes one strand of a turning helix, with a bright head running down it. */
export const spiral: Action = {
  name: "spiral",
  place(_index, time, env, out) {
    const y = env.along * 2 - 1; // top to bottom of the body, -1 to 1
    const angle = (env.line / env.lines) * 2 * Math.PI + y * 4.5 + time * 1.2;
    const radius = 0.72 * Math.sqrt(1 - 0.5 * y * y);
    out[0] = radius * Math.cos(angle);
    out[1] = 0.92 * y;
    out[2] = radius * Math.sin(angle);
    const head = (time * 0.35) % 1; // where the bright head is along the strand
    out[3] = 0.35 + 0.65 * env.along; // alpha
    out[4] = Math.abs(env.along - head) < 0.06 ? 1 : 0; // active: drawn brighter
  },
};

// A module constant, like the built-in actions. The engine morphs into it like any other.
const ACTIONS = [spiral] as const;

export default function ActionsCustom() {
  const [on, setOn] = useState(true);
  return (
    <div className="flex flex-col items-center gap-6">
      <AuraAgent size={140} actions={ACTIONS} action={on ? "spiral" : "resting"} />
      <Button variant="outline" size="sm" onClick={() => setOn(!on)} aria-pressed={on}>
        {on ? "Back to resting" : "Morph to spiral"}
      </Button>
    </div>
  );
}
