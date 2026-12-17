"use client";

import { createTraveller, type Traveller } from "@oona/aura/presence";
import { dock } from "@oona/aura/presence/moves";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";

const SIZE = 32;

export default function PresenceDock() {
  const card = useRef<HTMLDivElement>(null);
  const agent = useRef<HTMLDivElement>(null);
  const traveller = useRef<Traveller | null>(null);
  const undock = useRef<(() => Promise<void>) | null>(null);
  const [docked, setDocked] = useState(false);

  // In the card's parent box: on its right edge (docked), or a little way off it (resting).
  const spot = (gap: number) => ({ x: card.current!.offsetWidth + gap, y: card.current!.offsetHeight / 2 });

  useEffect(() => {
    const t = (traveller.current = createTraveller(agent.current!));
    t.jump(spot(36).x, spot(36).y);
    return () => {
      t.stop();
      void undock.current?.();
    };
  }, []);

  async function toggle() {
    setDocked(!docked);
    if (undock.current) {
      const release = undock.current;
      undock.current = null;
      void traveller.current!.to(spot(36).x, spot(36).y);
      return release();
    }
    // The edge bends by half the agent plus a gap; the agent goes to the same point.
    undock.current = dock(card.current!, { side: "right", at: 0.5, size: SIZE });
    await traveller.current!.to(spot(0).x, spot(0).y);
  }

  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-5 pr-14">
      <div className="relative w-full">
        <div ref={card} className="aura-raised flex flex-col gap-2 p-5 pr-8">
          <span className="aura-label">Reach this week</span>
          <span className="aura-num text-3xl">48.2K</span>
          <span className="text-sm text-muted-foreground">Up 31% on last week. Nothing here is covered when the agent docks.</span>
        </div>
        <div ref={agent} aria-hidden className="pointer-events-none absolute top-0 left-0 flex">
          <AuraAgent size={SIZE} />
        </div>
      </div>
      <Button variant="outline" size="sm" onClick={toggle} aria-pressed={docked}>
        {docked ? "Undock" : "Dock"}
      </Button>
    </div>
  );
}
