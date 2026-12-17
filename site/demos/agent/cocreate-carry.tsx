"use client";

import { analyzing } from "@oona/aura/actions/analyzing";
import { listening } from "@oona/aura/actions/listening";
import { carry } from "@oona/aura/cocreate";
import { createTraveller } from "@oona/aura/presence";
import { useEffect, useRef, useState } from "react";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [listening, analyzing] as const;
const STATS = [["Reach", "48.2K"], ["Saves", "1,204"], ["Watch time", "71%"]];

export default function CocreateCarry() {
  const scene = useRef<HTMLDivElement>(null);
  const agent = useRef<HTMLDivElement>(null);
  const tiles = useRef<HTMLButtonElement[]>([]);
  const ask = useRef<(tile: HTMLButtonElement) => void>(() => {});
  const [action, setAction] = useState("resting");
  const [status, setStatus] = useState("Drag the agent onto a number, or press one.");

  useEffect(() => {
    const t = createTraveller(agent.current!);
    const home = { x: 24, y: scene.current!.offsetHeight - 20 };
    t.jump(home.x, home.y);
    // Every tile is also a button: a drag is never the only way.
    let turn = 0;
    ask.current = async (tile) => {
      const mine = ++turn;
      setAction("analyzing");
      setStatus(`Asked about ${tile.dataset.label}.`);
      await t.to(tile.offsetLeft + tile.offsetWidth - 8, tile.offsetTop + 8);
      await new Promise((resolve) => setTimeout(resolve, 1600));
      if (mine !== turn) return; // picked up or asked again meanwhile
      setAction("resting");
      await t.to(home.x, home.y);
    };
    let from = home;
    const release = carry<HTMLButtonElement>(agent.current!, {
      targets: () => tiles.current,
      onStart: () => {
        turn++;
        from = t.position;
        setAction("listening");
      },
      onMove: (dx, dy) => t.jump(from.x + dx, from.y + dy), // carry reports; you move
      onDrop: (over) => {
        if (over) return ask.current(over);
        setAction("resting");
        void t.to(home.x, home.y);
      },
    });
    return () => {
      release();
      t.stop();
    };
  }, []);

  return (
    <div ref={scene} className="relative w-full max-w-md pb-14">
      <div className="grid grid-cols-3 gap-2">
        {STATS.map(([label, value], i) => (
          <button
            key={label}
            ref={(el) => void (el && (tiles.current[i] = el))}
            type="button"
            data-label={label}
            onClick={(event) => ask.current(event.currentTarget)}
            className="aura-raised flex flex-col gap-1.5 p-3 text-left outline-none transition-transform focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[aura-over]:-translate-y-1 data-[aura-over]:shadow-md"
          >
            <span className="aura-label truncate">{label}</span>
            <span className="aura-num text-lg">{value}</span>
          </button>
        ))}
      </div>
      <p className="absolute right-0 bottom-3 left-12 text-[13px] text-muted-foreground" aria-live="polite">
        {status}
      </p>
      <div ref={agent} className="aura-glass-thin absolute top-0 left-0 flex cursor-grab touch-none rounded-full p-1.5 shadow-md active:cursor-grabbing">
        <AuraAgent size={24} actions={ACTIONS} action={action} role="img" aria-label="The agent. Drag it onto a number." />
      </div>
    </div>
  );
}
