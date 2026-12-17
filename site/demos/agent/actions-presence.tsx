"use client";

import { listening } from "@oona/aura/actions/listening";
import { recording } from "@oona/aura/actions/recording";
import { speaking } from "@oona/aura/actions/speaking";
import { AuraAgent } from "@/lib/aura/agent";

// Presence: the agent is here, hearing, talking or taking a recording. `resting` is built in.
const ACTIONS = [listening, speaking, recording] as const;
const SHOWN = ["resting", ...ACTIONS.map((action) => action.name)];

export default function ActionsPresence() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-x-10 gap-y-6">
      {SHOWN.map((name) => (
        <figure key={name} className="flex flex-col items-center gap-3">
          <AuraAgent size={64} actions={ACTIONS} action={name} />
          <figcaption className="font-mono text-[13px] text-muted-foreground">{name}</figcaption>
        </figure>
      ))}
    </div>
  );
}
