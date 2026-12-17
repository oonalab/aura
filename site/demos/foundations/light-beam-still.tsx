"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

// Still holds the light with no motion. One light, coral, says the work stopped and why.
export default function LightBeamStill() {
  const [fixed, setFixed] = useState(false);

  return (
    <article
      data-beam="still"
      data-aura-light="coral"
      data-busy={!fixed || undefined}
      className="aura-beam aura-raised flex w-full max-w-sm flex-col gap-3 p-5"
    >
      <span className="aura-label">Spring sale · Tue 17:00</span>
      <p className="text-base font-semibold" aria-live="polite">
        {fixed ? "Caption shortened. Posting at 17:00." : "Didn't go out. The caption is 40 characters over the limit."}
      </p>
      <div className="flex gap-2">
        <Button size="sm" onClick={() => setFixed(true)} disabled={fixed}>
          Shorten it
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setFixed(false)}>
          Replay
        </Button>
      </div>
    </article>
  );
}
