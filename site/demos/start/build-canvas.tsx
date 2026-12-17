"use client";

import { searching } from "@oona/aura/actions/searching";
import { createTraveller, type Traveller } from "@oona/aura/presence";
import { useEffect, useRef, useState } from "react";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [searching] as const;
const PLACES = [
  { name: "Lisbon", x: 0.22, y: 0.62 },
  { name: "Berlin", x: 0.55, y: 0.28 },
  { name: "Athens", x: 0.8, y: 0.7 },
];

// Click a place. The agent leaves where it is and travels there on a spring.
export default function BuildCanvas() {
  const map = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLSpanElement>(null);
  const agent = useRef<Traveller | null>(null);
  const [at, setAt] = useState<string | null>(null);

  useEffect(() => {
    agent.current = createTraveller(body.current!);
    agent.current.jump(24, 24);
    return () => agent.current?.stop();
  }, []);

  async function go(place: (typeof PLACES)[number]) {
    const box = map.current!;
    setAt(null);
    await agent.current?.to(place.x * box.clientWidth, place.y * box.clientHeight - 22);
    setAt(place.name);
  }

  return (
    <div ref={map} className="aura-raised relative h-56 w-full max-w-md">
      {PLACES.map((place) => (
        <button
          key={place.name}
          type="button"
          onClick={() => go(place)}
          aria-pressed={at === place.name}
          className="absolute -translate-1/2 rounded-full bg-muted px-2.5 py-1 text-xs font-medium aria-pressed:bg-foreground aria-pressed:text-background"
          style={{ left: `${place.x * 100}%`, top: `${place.y * 100}%` }}
        >
          {place.name}
        </button>
      ))}
      <span ref={body} aria-hidden className="pointer-events-none absolute top-0 left-0">
        <AuraAgent size={28} actions={ACTIONS} action={at ? "searching" : "resting"} />
      </span>
      <p aria-live="polite" className="aura-label absolute bottom-3 left-4 text-[11px]">
        {at ? `Looking at ${at}` : "Pick a place"}
      </p>
    </div>
  );
}
