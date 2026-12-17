"use client";

import { useEffect, useRef, useState } from "react";
import { AuraAxis, AuraBars } from "@/lib/aura/charts";

const REACH = [12, 18, 15, 22, 19, 25, 21, 24, 88, 31, 27, 29, 33, 35];
const DAYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14"].map((d) => `Mar ${d}`);
// Label every other day so the axis fits on a phone.
const AXIS = DAYS.map((day, i) => (i % 2 === 0 ? day.slice(4) : ""));
const thousands = (n: number) => `${n}K`;

/**
 * A card in the agent's reply: two weeks of reach, the usual range and a target. The one lit
 * bar is the day the agent is pointing at in its sentence.
 */
export default function ChartsStage() {
  const card = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  // Nothing grows on load: the bars rise when the card first scrolls into view.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setShown(true);
      observer.disconnect();
    });
    observer.observe(card.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={card} className="aura-raised flex w-full max-w-xl flex-col gap-5 p-5" aria-label="Reach">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="aura-label">Reach per day</span>
          <span className="text-sm">March 9 was 4.2× your usual.</span>
        </div>
        {/* A plain fact, so a plain badge with no light. */}
        <span className="rounded-md border px-2 py-0.5 text-xs font-medium text-muted-foreground">The studio tour</span>
      </div>
      <div>
        <AuraBars
          values={REACH}
          names={DAYS}
          format={thousands}
          lit={8}
          usual={[15, 30]}
          baseline={24}
          off={!shown}
          className="[--aura-chart:160px]"
          label="Reach per day for 14 days. March 9 was 4.2 times the usual."
        />
        <AuraAxis labels={AXIS} />
      </div>
    </section>
  );
}
