"use client";

import { writing } from "@oona/aura/actions/writing";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraWork, type AuraWorkState } from "@/lib/aura/work";

const ACTIONS = [writing] as const;
const STARTED = Date.now() - 14_000;
const SAY: Record<AuraWorkState, string> = {
  working: "Writing the captions",
  waiting: "Which frame should be the cover?",
  stopped: "The upload failed.",
  done: "Captions ready",
};
const STATES = Object.keys(SAY) as AuraWorkState[];

// The card's light follows the state: it turns while working, breathes while it asks, holds
// still in coral when stopped and lands as a mint edge when done. Work carries the words.
export default function WorkStates() {
  const [state, setState] = useState<AuraWorkState>("working");

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-5">
      <article
        data-busy={state !== "done" || undefined}
        data-beam={state === "waiting" ? "breathe" : state === "stopped" ? "still" : undefined}
        data-aura-light={state === "done" ? "mint" : state === "stopped" ? "coral" : undefined}
        className={`aura-beam aura-raised flex w-full flex-col gap-3 p-4 ${state === "done" ? "aura-edge" : ""}`}
      >
        <span className="aura-label">Post 4</span>
        <AuraWork work={{ state, action: "writing", say: SAY[state], startedAt: STARTED }} actions={ACTIONS} zoom="line" className="w-full">
          <Button size="sm" onClick={() => setState("working")}>
            {state === "waiting" ? "Frame 212" : "Try again"}
          </Button>
        </AuraWork>
      </article>
      <div role="group" aria-label="State" className="flex flex-wrap justify-center gap-1">
        {STATES.map((s) => (
          <Button key={s} size="sm" variant={s === state ? "secondary" : "ghost"} aria-pressed={s === state} onClick={() => setState(s)}>
            {s}
          </Button>
        ))}
      </div>
    </div>
  );
}
