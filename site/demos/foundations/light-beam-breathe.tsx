"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

// Breathe pulses the whole edge in place. Nothing travels: the agent is waiting on you.
export default function LightBeamBreathe() {
  const [answered, setAnswered] = useState(false);

  return (
    <article
      data-beam="breathe"
      data-busy={!answered || undefined}
      className="aura-beam aura-raised flex w-full max-w-sm flex-col gap-3 p-5"
    >
      <span className="aura-label">Draft 3</span>
      <p className="text-base font-semibold" aria-live="polite">
        {answered ? "Cover picked. Cutting the draft." : "Which frame should be the cover?"}
      </p>
      <div className="flex gap-2">
        <Button size="sm" onClick={() => setAnswered(true)} disabled={answered}>
          Frame 212
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setAnswered(false)}>
          Ask again
        </Button>
      </div>
    </article>
  );
}
