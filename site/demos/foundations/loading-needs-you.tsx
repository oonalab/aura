"use client";

import { searching } from "@oona/aura/actions/searching";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraWork } from "@/lib/aura/work";

const ACTIONS = [searching] as const;
const STARTED = Date.now() - 21_000;

// When it needs you, the line stays and asks, the answers sit beside it, the mark rests and
// the beam breathes.
export default function LoadingNeedsYou() {
  const [waiting, setWaiting] = useState(true);

  return (
    <article data-busy data-beam={waiting ? "breathe" : undefined} className="aura-beam aura-raised flex w-full max-w-sm flex-col gap-4 p-5">
      <AuraWork
        actions={ACTIONS}
        zoom="line"
        className="w-full"
        work={{ state: waiting ? "waiting" : "working", action: "searching", say: waiting ? "Two frames fit. Pick the cover." : "Cutting with frame 212", startedAt: STARTED }}
      >
        <Button size="sm" onClick={() => setWaiting(false)}>Frame 212</Button>
        <Button size="sm" variant="ghost" onClick={() => setWaiting(false)}>Frame 340</Button>
      </AuraWork>
      <Button size="sm" variant="ghost" className="self-start" onClick={() => setWaiting(true)} disabled={waiting}>
        Ask again
      </Button>
    </article>
  );
}
