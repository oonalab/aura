"use client";

import { connecting } from "@oona/aura/actions/connecting";
import { working } from "@oona/aura/actions/working";
import { AuraAgent } from "@/lib/aura/agent";

// Doing: long jobs and calls to other systems.
const ACTIONS = [working, connecting] as const;
const SHOWN = ACTIONS.map((action) => action.name);

export default function ActionsDoing() {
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
