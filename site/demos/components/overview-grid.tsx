"use client";

import { thinking } from "@oona/aura/actions/thinking";
import Link from "next/link";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { AuraAgent } from "@/lib/aura/agent";
import { AuraBars } from "@/lib/aura/charts";
import { AuraMessage, AuraThread } from "@/lib/aura/message";
import { AuraMeter } from "@/lib/aura/meter";
import { AuraNumber } from "@/lib/aura/number";
import { AuraStat } from "@/lib/aura/stat";

const ACTIONS = [thinking] as const;
const BARS = [12, 18, 15, 22, 19, 41, 24];

/**
 * One tile per part, live. The whole tile is the link; the part inside is decoration.
 * Everything is ink: the grid is a menu, not work, so nothing is lit.
 */
function Tile({ href, name, children }: { href: string; name: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="aura-raised aura-press flex min-h-40 flex-col gap-4 p-4 outline-none hover:ring-1 hover:ring-border focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <span className="aura-label">{name}</span>
      <span aria-hidden="true" className="pointer-events-none flex flex-1 flex-col items-center justify-center gap-3">
        {children}
      </span>
    </Link>
  );
}

export default function OverviewGrid() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 2200);
    return () => clearInterval(timer);
  }, []);
  const even = tick % 2 === 0;

  return (
    <nav aria-label="Components" className="grid w-full max-w-3xl grid-cols-2 gap-2 md:grid-cols-4">
      <Tile href="/controls/" name="Controls">
        <span
          className="aura-seg grid h-8 w-full grid-cols-3 rounded-lg bg-muted p-[3px] text-xs"
          style={{ "--aura-seg-n": 3, "--aura-seg-i": tick % 3 } as CSSProperties}
        >
          {["Day", "Week", "Year"].map((name) => <span key={name} className="grid place-items-center">{name}</span>)}
        </span>
      </Tile>
      <Tile href="/meter/" name="Meter">
        <AuraMeter value={even ? 0.35 : 0.8} label="Example" className="w-full" />
      </Tile>
      <Tile href="/number/" name="Number">
        <AuraNumber value={48204 + tick * 37} className="text-2xl" />
      </Tile>
      <Tile href="/stat/" name="Stat">
        <AuraStat label="Reach" value={even ? 9870 : 48204} verdict={even ? "usual" : "4.2×"} className="w-full p-3 [&_.text-3xl]:text-xl" />
      </Tile>
      <Tile href="/work/" name="Work">
        {/* The tile is a link, so it shows the mark and the pending fill, not the part's button. */}
        <span className="flex w-full items-center gap-2.5">
          <AuraAgent size={20} actions={ACTIONS} action="thinking" />
          <span data-live className="aura-pending h-4 flex-1 rounded" />
        </span>
      </Tile>
      <Tile href="/charts/" name="Charts">
        <AuraBars values={BARS} strong={[5]} label="Example" className="w-full [--aura-chart:64px]" />
      </Tile>
      <Tile href="/chat-parts/" name="Chat parts">
        <AuraThread className="w-full gap-2 text-xs [&_.aura-msg]:text-xs">
          <AuraMessage from="you" className="px-3 py-1.5">Why?</AuraMessage>
          <AuraMessage from="agent" mark={<AuraAgent size={16} />}>It opened on the result.</AuraMessage>
        </AuraThread>
      </Tile>
    </nav>
  );
}
