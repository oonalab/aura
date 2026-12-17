"use client";

import { planning } from "@oona/aura/actions/planning";
import { thinking } from "@oona/aura/actions/thinking";
import { writing } from "@oona/aura/actions/writing";
import { useState } from "react";
import { AuraAgent } from "@/lib/aura/agent";

// A module constant: a new array on every render would rebuild the agent.
const ACTIONS = [thinking, planning, writing] as const;
const STEPS = [
  ["thinking", "Thinking it through"],
  ["planning", "Laying out the steps"],
  ["writing", "Writing your answer"],
] as const;

/** One agent that morphs as the work changes. The text beside it is what is announced. */
export function Reply() {
  const [step, setStep] = useState(0);
  const [action, label] = STEPS[step];
  return (
    <p style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <AuraAgent actions={ACTIONS} action={action} size={28} />
      <span aria-live="polite">{label}</span>
      <button type="button" onClick={() => setStep((step + 1) % STEPS.length)}>
        Next
      </button>
    </p>
  );
}
