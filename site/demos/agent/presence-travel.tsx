"use client";

import { createTraveller, type Traveller } from "@oona/aura/presence";
import { useEffect, useRef, useState } from "react";
import { AuraAgent } from "@/lib/aura/agent";

const PARTS = [["Hook", "0:00"], ["Middle", "0:04"], ["Ending", "0:26"]] as const;

/** A tile's top-right corner, in the scene's box: just off what the agent points at. */
function corner(scene: HTMLElement, tile: HTMLElement) {
  const a = tile.getBoundingClientRect();
  const b = scene.getBoundingClientRect();
  return { x: a.right - b.left, y: a.top - b.top };
}

export default function PresenceTravel() {
  const scene = useRef<HTMLDivElement>(null);
  const agent = useRef<HTMLDivElement>(null);
  const tiles = useRef<HTMLButtonElement[]>([]);
  const traveller = useRef<Traveller | null>(null);
  const [at, setAt] = useState(0);

  useEffect(() => {
    const t = (traveller.current = createTraveller(agent.current!));
    const start = corner(scene.current!, tiles.current[0]);
    t.jump(start.x, start.y);
    return () => t.stop();
  }, []);

  // Click quickly: each `to` takes over from wherever the agent is.
  function go(index: number) {
    setAt(index);
    const target = corner(scene.current!, tiles.current[index]);
    void traveller.current!.to(target.x, target.y);
  }

  return (
    <div ref={scene} className="relative grid w-full max-w-md grid-cols-3 gap-3">
      {PARTS.map(([part, time], i) => (
        <button
          key={part}
          ref={(el) => void (el && (tiles.current[i] = el))}
          type="button"
          onClick={() => go(i)}
          aria-pressed={at === i}
          className="aura-raised flex flex-col gap-1 p-3 text-left text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-pressed:font-medium"
        >
          <span className="aura-num text-xs text-muted-foreground">{time}</span>
          {part}
        </button>
      ))}
      <div ref={agent} aria-hidden className="aura-glass-thin pointer-events-none absolute top-0 left-0 flex rounded-full p-1 shadow-md">
        <AuraAgent size={20} />
      </div>
    </div>
  );
}
