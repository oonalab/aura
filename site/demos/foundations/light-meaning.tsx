"use client";

import { done } from "@oona/aura/actions/done";
import { thinking } from "@oona/aura/actions/thinking";
import { waiting } from "@oona/aura/actions/waiting";
import { writing } from "@oona/aura/actions/writing";
import { label } from "@oona/aura/announce";
import { meaning } from "@oona/aura/paints";
import { useState } from "react";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [thinking, writing, waiting, done] as const;
// The agent takes the colour of its work: violet, magenta, mint. While it waits on you it
// stays ink; the surface that holds the question breathes instead.
const PAINT = meaning();

export default function LightMeaning() {
  const [action, setAction] = useState<string>("thinking");
  return (
    <div className="flex flex-col items-center gap-6">
      <AuraAgent size={96} actions={ACTIONS} action={action} paint={PAINT} />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {label(action)}
      </p>
      <div role="group" aria-label="Action" className="flex flex-wrap justify-center gap-1">
        {ACTIONS.map(({ name }) => (
          <button
            key={name}
            type="button"
            aria-pressed={action === name}
            onClick={() => setAction(name)}
            className="h-8 rounded-md px-3 font-mono text-xs text-muted-foreground hover:bg-background hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none aria-pressed:bg-background aria-pressed:text-foreground"
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
