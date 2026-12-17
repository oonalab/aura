"use client";

import { done } from "@oona/aura/actions/done";
import { searching } from "@oona/aura/actions/searching";
import { createTraveller, type Traveller } from "@oona/aura/presence";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [searching, done] as const;
// Places on a 1800 × 1200 map, in map pixels.
const PLACES = [
  { name: "Elm Street bakery", x: 560, y: 420 },
  { name: "Riverside market", x: 1220, y: 480 },
  { name: "Old mill café", x: 880, y: 820 },
];
// Blocks of buildings, as left, top, width, height in map pixels.
const BLOCKS = [
  [420, 300, 120, 80],
  [620, 300, 90, 140],
  [1100, 360, 160, 90],
  [1300, 600, 120, 120],
  [760, 700, 90, 90],
  [980, 900, 150, 70],
  [520, 520, 80, 60],
  [1240, 260, 70, 70],
];

export default function CanvasMap() {
  const frame = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLSpanElement>(null);
  const pins = useRef<(HTMLElement | null)[]>([]);
  const traveller = useRef<Traveller | null>(null);
  const trip = useRef(0);
  const [focus, setFocus] = useState({ x: 900, y: 600 });
  const [action, setAction] = useState("resting");

  useEffect(() => {
    const agent = (traveller.current = createTraveller(body.current!));
    agent.jump(30, 30);
    return () => agent.stop();
  }, []);

  async function go(index: number) {
    const mine = ++trip.current;
    setFocus(PLACES[index]); // the camera pans, so the pin moves under the frame
    setAction("searching");
    // follow() asks where the pin is every frame and lands once it has stopped moving.
    await traveller.current!.follow(() => {
      const pin = pins.current[index]?.getBoundingClientRect();
      const box = frame.current?.getBoundingClientRect();
      return pin && box ? { x: pin.left - box.left + pin.width / 2, y: pin.top - box.top - 18 } : null;
    });
    if (mine === trip.current) setAction("done");
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <div ref={frame} className="aura-raised relative h-80 overflow-hidden">
        <div
          aria-hidden
          className="absolute top-1/2 left-1/2 h-[1200px] w-[1800px] bg-[linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] bg-size-[60px_60px] transition-[translate] duration-(--aura-duration-heavy) ease-aura-heavy"
          style={{ translate: `${-focus.x}px ${-focus.y}px` }}
        >
          <i className="absolute top-[560px] -left-20 h-16 w-[2000px] -rotate-6 bg-muted" />
          <i className="absolute top-0 left-[1020px] h-full w-10 rotate-12 bg-muted" />
          <i className="absolute top-[700px] left-[420px] size-64 rounded-[40%] bg-muted" />
          {BLOCKS.map(([left, top, width, height]) => (
            <i key={`${left}-${top}`} className="absolute rounded-md border bg-muted/50" style={{ left, top, width, height }} />
          ))}
          {PLACES.map((place, i) => (
            <span key={place.name} className="absolute flex items-center gap-2" style={{ left: place.x - 6, top: place.y - 6 }}>
              <i ref={(el) => void (pins.current[i] = el)} className="size-3 rounded-full bg-foreground ring-4 ring-background" />
              <b className="text-[12px] font-medium">{place.name}</b>
            </span>
          ))}
        </div>
        <span ref={body} className="pointer-events-none absolute top-0 left-0">
          <AuraAgent size={28} actions={ACTIONS} action={action} />
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {PLACES.map((place, i) => (
          <Button key={place.name} variant="secondary" size="sm" className="rounded-full" onClick={() => void go(i)}>
            {place.name}
          </Button>
        ))}
      </div>
    </div>
  );
}
