"use client";

import { working } from "@oona/aura/actions/working";
import { createTraveller, type Traveller } from "@oona/aura/presence";
import { useEffect, useRef, useState } from "react";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [working] as const;
const CARDS = ["Hook", "Middle", "Ending", "Caption", "Cover", "Music"];

// The agent flies to the card it is working on. A new move starts from wherever it is.
export default function MotionTravel() {
  const box = useRef<HTMLDivElement>(null);
  const agent = useRef<HTMLDivElement>(null);
  const traveller = useRef<Traveller | null>(null);
  const [at, setAt] = useState<string | null>(null);

  useEffect(() => {
    traveller.current = createTraveller(agent.current!);
    traveller.current.jump(24, 24);
    return () => traveller.current?.stop();
  }, []);

  const goTo = (card: HTMLElement, name: string) => {
    setAt(name);
    // Coordinates are the agent's centre in its offset parent: here, the top right of the card.
    void traveller.current?.to(card.offsetLeft + card.offsetWidth - 18, card.offsetTop + 18);
  };

  return (
    <div ref={box} className="relative w-full max-w-md">
      <ul className="grid grid-cols-2 gap-2 pt-10 sm:grid-cols-3">
        {CARDS.map((name) => (
          <li key={name}>
            <button type="button" aria-pressed={at === name} onClick={(e) => goTo(e.currentTarget, name)} className="aura-raised h-20 w-full px-4 text-left text-sm font-medium focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none">
              {name}
            </button>
          </li>
        ))}
      </ul>
      <div ref={agent} className="pointer-events-none absolute top-0 left-0">
        <AuraAgent size={28} actions={ACTIONS} action={at ? "working" : "resting"} />
      </div>
      <p className="sr-only" aria-live="polite">{at ? `The agent is working on ${at}` : ""}</p>
    </div>
  );
}
