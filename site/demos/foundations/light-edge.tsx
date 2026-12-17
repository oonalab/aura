"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const LANDED_MS = 1500;

// When work lands, one lit edge, then it goes. Add aura-edge, remove it after about 1.5 s:
// the CSS does not fade it by itself. aura-edge sets box-shadow: no shadow utility beside it.
export default function LightEdge() {
  const [landed, setLanded] = useState(true);

  useEffect(() => {
    if (!landed) return;
    const timer = setTimeout(() => setLanded(false), LANDED_MS);
    return () => clearTimeout(timer);
  }, [landed]);

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-5">
      <article data-aura-light="mint" className={`${landed ? "aura-edge" : ""} aura-raised flex w-full flex-col gap-3 p-5`}>
        <h4 className="text-base font-semibold">Three cuts ready</h4>
        <p className="text-sm text-muted-foreground">Each opens on the result and ends on the ask. The 30 second cut is the strongest.</p>
        <div className="flex gap-2">
          <Button size="sm">Review cuts</Button>
          <Button size="sm" variant="ghost">
            Later
          </Button>
        </div>
      </article>
      <Button size="sm" variant="outline" disabled={landed} onClick={() => setLanded(true)}>
        Replay
      </Button>
    </div>
  );
}
