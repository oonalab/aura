"use client";

import { done } from "@oona/aura/actions/done";
import { stuck } from "@oona/aura/actions/stuck";
import { waiting } from "@oona/aura/actions/waiting";
import { AuraAgent } from "@/lib/aura/agent";

// Status: where the work stands.
const ACTIONS = [waiting, done, stuck] as const;
const SHOWN = ACTIONS.map((action) => action.name);

export default function ActionsStatus() {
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
