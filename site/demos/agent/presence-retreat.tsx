"use client";

import { grow, pointIn } from "@oona/aura/presence";
import { retreat } from "@oona/aura/presence/moves";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";

const SOURCES = [["Your last 30 posts", "Instagram"], ["Retention by second", "Insights"], ["Three posts in your niche", "Saved"]];

export default function PresenceRetreat() {
  const mark = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(true);

  // Both moves take the agent's centre, in the panel's own box.
  const origin = () => {
    const box = mark.current!.getBoundingClientRect();
    return pointIn(panel.current!, { x: box.left + box.width / 2, y: box.top + box.height / 2 });
  };

  async function toggle() {
    setOpen(!open);
    if (open) return retreat(panel.current!, origin()); // closes onto the agent, then hides
    panel.current!.hidden = false;
    await grow(panel.current!, origin(), { from: 10 });
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center gap-3">
        <span ref={mark}>
          <AuraAgent size={28} />
        </span>
        <Button variant="outline" size="sm" onClick={toggle} aria-expanded={open}>
          {open ? "Done with sources" : "Show sources"}
        </Button>
      </div>
      <div ref={panel} className="aura-raised flex flex-col gap-1 p-2">
        <span className="aura-label px-2 pt-1 pb-1.5">Read for this answer</span>
        {SOURCES.map(([title, from]) => (
          <span key={title} className="flex items-baseline justify-between gap-3 rounded-md px-2 py-1.5 text-sm">
            {title}
            <span className="text-xs text-muted-foreground">{from}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
