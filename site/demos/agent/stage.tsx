"use client";

import { analyzing } from "@oona/aura/actions/analyzing";
import { done } from "@oona/aura/actions/done";
import { listening } from "@oona/aura/actions/listening";
import { planning } from "@oona/aura/actions/planning";
import { searching } from "@oona/aura/actions/searching";
import { thinking } from "@oona/aura/actions/thinking";
import { waiting } from "@oona/aura/actions/waiting";
import { writing } from "@oona/aura/actions/writing";
import { useState } from "react";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [listening, thinking, planning, searching, analyzing, writing, waiting, done] as const;
const ORDER = ["resting", ...ACTIONS.map((action) => action.name)];

/** One agent, large. Each click morphs it into the next action. */
export default function AgentStage() {
  const [step, setStep] = useState(0);
  const action = ORDER[step];
  return (
    <div className="flex flex-col items-center gap-6">
      <button
        type="button"
        onClick={() => setStep((step + 1) % ORDER.length)}
        className="rounded-full p-2 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        aria-label={`The agent is ${action}. Show the next action.`}
      >
        <AuraAgent size={220} actions={ACTIONS} action={action} />
      </button>
      <p className="aura-label" aria-live="polite">
        {action}
      </p>
    </div>
  );
}
