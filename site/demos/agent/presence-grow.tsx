"use client";

import { grow, pointIn } from "@oona/aura/presence";
import { useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";

export default function PresenceGrow() {
  const mark = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0);

  // Before paint, so the panel never shows whole first. It grows out of the agent's centre.
  useLayoutEffect(() => {
    if (!run) return;
    const box = mark.current!.getBoundingClientRect();
    void grow(panel.current!, pointIn(panel.current!, { x: box.left + box.width / 2, y: box.top + box.height / 2 }), { from: 12 });
  }, [run]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="aura-raised flex items-center gap-3 rounded-full py-2 pr-2 pl-3">
        <span ref={mark}>
          <AuraAgent size={24} />
        </span>
        <span className="flex-1 truncate text-sm">Which hook worked best?</span>
        <Button size="sm" className="rounded-full" onClick={() => setRun(run + 1)}>
          {run ? "Ask again" : "Ask"}
        </Button>
      </div>
      <div ref={panel} hidden={!run} className="aura-raised flex flex-col gap-2 p-4" aria-live="polite">
        <span className="aura-label">Best hook, last 30 days</span>
        <p className="font-medium">“I quit my job to film this.”</p>
        <p className="flex items-baseline gap-1.5 text-sm text-muted-foreground">
          <span className="aura-num text-base text-foreground">4.2×</span> your usual reach
        </p>
      </div>
    </div>
  );
}
