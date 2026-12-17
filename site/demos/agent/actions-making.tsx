"use client";

import { creating } from "@oona/aura/actions/creating";
import { editing } from "@oona/aura/actions/editing";
import { writing } from "@oona/aura/actions/writing";
import { AuraAgent } from "@/lib/aura/agent";

// Making: producing or changing something the person will see.
const ACTIONS = [writing, editing, creating] as const;
const SHOWN = ACTIONS.map((action) => action.name);

export default function ActionsMaking() {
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
