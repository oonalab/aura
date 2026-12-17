"use client";

import { done } from "@oona/aura/actions/done";
import { working } from "@oona/aura/actions/working";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [working, done] as const;
type Phase = "idle" | "working" | "landed" | "settled";
const NEXT = { working: ["landed", 2600], landed: ["settled", 1500] } as const;
const ACTION = { working: "working", landed: "done" } as Partial<Record<Phase, string>>;

// While work runs, the beam turns. When it lands, one lit edge for 1.5 s. Then nothing moves.
export default function MotionSettle() {
  const [phase, setPhase] = useState<Phase>("idle");

  useEffect(() => {
    if (phase !== "working" && phase !== "landed") return;
    const [to, ms] = NEXT[phase];
    const timer = setTimeout(() => setPhase(to), ms);
    return () => clearTimeout(timer);
  }, [phase]);

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-5">
      <article
        data-busy={phase === "working" || undefined}
        data-aura-light={phase === "landed" ? "mint" : undefined}
        className={`aura-beam aura-raised flex w-full items-center gap-4 p-4 ${phase === "landed" ? "aura-edge" : ""}`}
      >
        <AuraAgent size={40} actions={ACTIONS} action={ACTION[phase] ?? "resting"} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-sm font-medium" aria-live="polite">
            {phase === "working" ? "Cutting your draft" : phase === "idle" ? "Draft 3" : "Three cuts ready"}
          </span>
          <span className="text-xs text-muted-foreground">{phase === "settled" ? "Nothing loops at rest." : " "}</span>
        </div>
      </article>
      <Button size="sm" variant="outline" disabled={phase === "working"} onClick={() => setPhase("working")}>
        Run the job
      </Button>
    </div>
  );
}
