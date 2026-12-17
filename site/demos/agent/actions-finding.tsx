"use client";

import { analyzing } from "@oona/aura/actions/analyzing";
import { researching } from "@oona/aura/actions/researching";
import { searching } from "@oona/aura/actions/searching";
import { summarizing } from "@oona/aura/actions/summarizing";
import { AuraAgent } from "@/lib/aura/agent";

// Finding: reading, measuring and condensing.
const ACTIONS = [searching, researching, analyzing, summarizing] as const;
const SHOWN = ACTIONS.map((action) => action.name);

export default function ActionsFinding() {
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
