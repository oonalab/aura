"use client";

import { writing } from "@oona/aura/actions/writing";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraWork, type AuraWorkInfo } from "@/lib/aura/work";

const ACTIONS = [writing] as const;
type State = "working" | "landed" | "offered" | "kept" | "dismissed";
const NEXT: Partial<Record<State, [State, number]>> = { working: ["landed", 2600], landed: ["offered", 1500] };
const SHOWS: Record<State, string> = {
  working: "Beam, turning",
  landed: "One lit edge",
  offered: "Beam, breathing",
  kept: "No light",
  dismissed: "No light",
};
const HOOK = "“This room was empty six weeks ago.”";
const OLD = "“Here is my studio.”";

// One card passes through every hold. The light says whose it is; Work says what, in words.
export default function StatusStage() {
  const [state, setState] = useState<State>("working");
  useEffect(() => {
    const next = NEXT[state];
    if (!next) return;
    const timer = setTimeout(() => setState(next[0]), next[1]);
    return () => clearTimeout(timer);
  }, [state]);

  const work: AuraWorkInfo | null =
    state === "working" ? { state: "working", action: "writing", say: "Rewriting the hook" }
    : state === "offered" ? { state: "waiting", say: "Use this hook?" }
    : null;

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <article
        data-busy={state === "working" || state === "offered" ? "" : undefined}
        data-beam={state === "offered" ? "breathe" : undefined}
        data-aura-light={state === "landed" ? "mint" : undefined}
        className={`aura-raised aura-beam flex min-h-44 flex-col gap-3 p-5 ${state === "landed" ? "aura-edge" : ""}`}
      >
        <span className="aura-label">{state === "offered" ? "Suggested hook" : "Hook"} · Studio tour</span>
        <p className="text-base font-semibold">{state === "working" || state === "dismissed" ? OLD : HOOK}</p>
        {work ? (
          <AuraWork work={work} actions={ACTIONS} zoom="line" className="w-full">
            <Button size="sm" onClick={() => setState("kept")}>Keep</Button>
            <Button size="sm" variant="ghost" onClick={() => setState("dismissed")}>Dismiss</Button>
          </AuraWork>
        ) : (
          <span className="w-fit rounded-md border px-2 py-0.5 text-xs font-medium text-muted-foreground">
            {state === "landed" ? "Rewritten" : state === "kept" ? "Yours" : "Dismissed"}
          </span>
        )}
      </article>
      <div className="flex items-center justify-between gap-3">
        <span className="aura-label">{SHOWS[state]}</span>
        <Button variant="outline" size="sm" onClick={() => setState("working")}>
          Replay
        </Button>
      </div>
    </div>
  );
}
