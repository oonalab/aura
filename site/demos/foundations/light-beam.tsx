"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

type Phase = "idle" | "busy" | "landed" | "settled";
const WORDS: Record<Phase, string> = { idle: "Ready to cut", busy: "Cutting your draft", landed: "Three cuts ready", settled: "Three cuts ready" };
const NEXT = { busy: ["landed", 3200], landed: ["settled", 1500] } as const;

export default function LightBeam() {
  const [phase, setPhase] = useState<Phase>("idle");

  useEffect(() => {
    if (phase !== "busy" && phase !== "landed") return;
    const [to, ms] = NEXT[phase];
    const timer = setTimeout(() => setPhase(to), ms);
    return () => clearTimeout(timer);
  }, [phase]);

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-5">
      {/* The beam turns while data-busy is set; when the work lands, a lit edge for 1.5 s, then none. */}
      <article
        data-busy={phase === "busy" || undefined}
        data-aura-light={phase === "landed" ? "mint" : undefined}
        className={`aura-beam aura-raised flex w-full flex-col gap-1.5 p-5 ${phase === "landed" ? "aura-edge" : ""}`}
      >
        <span className="aura-label">Draft 3</span>
        <span className="text-base font-semibold" aria-live="polite">
          {WORDS[phase]}
        </span>
      </article>
      <Button size="sm" variant="outline" onClick={() => setPhase("busy")} disabled={phase === "busy"}>
        {phase === "idle" ? "Run the job" : "Run again"}
      </Button>
    </div>
  );
}
