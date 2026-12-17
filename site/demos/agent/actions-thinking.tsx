"use client";

import { organizing } from "@oona/aura/actions/organizing";
import { planning } from "@oona/aura/actions/planning";
import { thinking } from "@oona/aura/actions/thinking";
import { AuraAgent } from "@/lib/aura/agent";

// Thinking: work with no visible output yet.
const ACTIONS = [thinking, planning, organizing] as const;
const SHOWN = ACTIONS.map((action) => action.name);

export default function ActionsThinking() {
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
