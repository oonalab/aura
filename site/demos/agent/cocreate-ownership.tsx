"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

type State = "working" | "landed" | "offered" | "kept" | "dismissed";
const NEXT: Partial<Record<State, [State, number]>> = { working: ["landed", 2400], landed: ["offered", 1400] };
const SAYS: Record<State, string> = {
  working: "The agent is rewriting the hook",
  landed: "Rewritten",
  offered: "Suggested, waiting for you",
  kept: "Kept: yours now",
  dismissed: "Dismissed",
};

export default function CocreateOwnership() {
  const [state, setState] = useState<State>("offered");
  useEffect(() => {
    const next = NEXT[state];
    if (!next) return;
    const timer = setTimeout(() => setState(next[0]), next[1]);
    return () => clearTimeout(timer);
  }, [state]);

  // One card, one light at a time: the beam turns while the agent works, one lit edge when it
  // lands, the beam breathes while the agent offers it. Kept, it has no light at all.
  const lit = state === "working" || state === "offered";
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <article
        data-busy={lit ? "" : undefined}
        data-beam={state === "offered" ? "breathe" : undefined}
        data-aura-light={state === "landed" ? "mint" : undefined}
        className={`aura-raised aura-beam flex flex-col gap-2 p-4 ${state === "landed" ? "aura-edge" : ""}`}
      >
        <span className="aura-label">{state === "offered" ? "Suggested hook" : "Hook"} · Studio tour</span>
        <p className="font-medium">
          {state === "working" || state === "dismissed" ? "“Here is my studio.”" : "“This room was empty six weeks ago.”"}
        </p>
        {/* Hidden, not removed, so the card keeps its size when it changes hands. */}
        <div className={`flex gap-2 pt-1 ${state === "offered" ? "" : "invisible"}`}>
          <Button size="sm" onClick={() => setState("kept")}>Keep</Button>
          <Button size="sm" variant="ghost" onClick={() => setState("dismissed")}>Dismiss</Button>
        </div>
      </article>
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] text-muted-foreground" aria-live="polite">
          {SAYS[state]}
        </span>
        <Button variant="outline" size="sm" onClick={() => setState("working")}>
          Replay
        </Button>
      </div>
    </div>
  );
}
