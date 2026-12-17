"use client";

import { writing } from "@oona/aura/actions/writing";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraWork } from "@/lib/aura/work";
import { cn } from "@/lib/utils";

const ACTIONS = [writing] as const;
const BEFORE = "Our sourdough timelapse: 36 hours in 30 seconds.";
const AFTER = "36 hours of sourdough, in the time it takes to read this.";

// One card, one light at a time: the beam turns while the agent works, one lit edge when it
// lands, then the beam breathes while the agent offers it, until the person keeps it. While it
// works, the text's place shows AuraWork at `line`: the mark, what it is doing and the time.
type Stage = "idle" | "working" | "landed" | "proposed";
const NEXT: Partial<Record<Stage, [Stage, number]>> = { working: ["landed", 2000], landed: ["proposed", 1200] };

export default function CoEditingCard() {
  const [stage, setStage] = useState<Stage>("idle");
  const [kept, setKept] = useState(BEFORE);

  useEffect(() => {
    const next = NEXT[stage];
    if (!next) return;
    const timer = setTimeout(() => setStage(next[0]), next[1]);
    return () => clearTimeout(timer);
  }, [stage]);

  const text = stage === "idle" ? kept : AFTER;
  return (
    <article
      data-busy={stage === "working" || stage === "proposed" ? "" : undefined}
      data-beam={stage === "proposed" ? "breathe" : undefined}
      data-aura-light={stage === "landed" ? "mint" : undefined}
      className={cn("aura-raised aura-beam flex w-full max-w-sm flex-col gap-3 p-5", stage === "landed" && "aura-edge")}
    >
      <p className="aura-label" aria-live="polite">{stage === "proposed" ? "Suggested caption" : "Caption"} · Thursday</p>
      <div className="min-h-[3lh] text-[15px] leading-relaxed">
        {stage === "working" ? <AuraWork zoom="line" actions={ACTIONS} work={{ state: "working", action: "writing", say: "Rewriting the caption" }} /> : <p>{text}</p>}
      </div>
      {stage === "proposed" ? (
        <div className="flex justify-end gap-2">
          <Button size="sm" variant="ghost" onClick={() => setStage("idle")}>
            Undo
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setKept(AFTER);
              setStage("idle");
            }}
          >
            Keep
          </Button>
        </div>
      ) : (
        <Button size="sm" variant="secondary" className="self-end" disabled={stage !== "idle"} onClick={() => setStage("working")}>
          Ask Orbi to rewrite
        </Button>
      )}
    </article>
  );
}
