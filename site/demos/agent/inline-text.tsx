"use client";

import { done } from "@oona/aura/actions/done";
import { thinking } from "@oona/aura/actions/thinking";
import { writing } from "@oona/aura/actions/writing";
import { useEffect, useState } from "react";
import { AuraAgent } from "@/lib/aura/agent";

// A module constant: a new array on every render would rebuild the agent.
const ACTIONS = [thinking, writing, done] as const;
const STEPS = [
  ["thinking", "Thinking it through"],
  ["writing", "Writing your answer"],
  ["done", "Done"],
] as const;

export default function InlineText() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 2400);
    return () => clearInterval(timer);
  }, []);

  const [action, text] = STEPS[step];
  return (
    <p className="flex items-center gap-2.5 text-sm">
      <AuraAgent size={20} actions={ACTIONS} action={action} />
      <span aria-live="polite">{text}</span>
    </p>
  );
}
