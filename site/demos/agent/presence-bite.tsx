"use client";

import { createTraveller, type Traveller } from "@oona/aura/presence";
import { bite } from "@oona/aura/presence/moves";
import { useEffect, useRef, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { AuraAgent } from "@/lib/aura/agent";

const SIZE = 32;
const DEPTH = SIZE / 2 + 6;

export default function PresenceBite() {
  const card = useRef<HTMLDivElement>(null);
  const agent = useRef<HTMLDivElement>(null);
  const traveller = useRef<Traveller | null>(null);
  const [at, setAt] = useState(0.3);

  useEffect(() => {
    const el = card.current!;
    // `bite` returns a clip-path for one edge. Here the bend follows the agent every frame.
    const t = (traveller.current = createTraveller(agent.current!, {
      onFrame: (x) => (el.style.clipPath = bite(el, { side: "top", at: x / el.offsetWidth, depth: DEPTH })),
    }));
    t.jump(el.offsetWidth * 0.3, 0);
    return () => t.stop();
  }, []);

  function move(next: number) {
    setAt(next);
    void traveller.current!.to(card.current!.offsetWidth * next, 0);
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-6 pt-6">
      <div className="relative">
        <div ref={card} className="aura-raised flex flex-col gap-2 p-5 pt-9">
          <span className="aura-label">Script · draft 3</span>
          <p className="text-sm leading-relaxed">
            Open on the finished set. Then cut back to the empty room and show how we got there, one shelf at a time.
          </p>
        </div>
        <div ref={agent} aria-hidden className="pointer-events-none absolute top-0 left-0 flex">
          <AuraAgent size={SIZE} />
        </div>
      </div>
      <div className="flex flex-col gap-3 text-sm">
        <span>Where the agent rests on the edge</span>
        <Slider value={[at]} min={0} max={1} step={0.01} onValueChange={([value]) => move(value)} aria-label="Where the agent rests" />
      </div>
    </div>
  );
}
