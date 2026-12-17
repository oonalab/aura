"use client";

import { organizing } from "@oona/aura/actions/organizing";
import { arrange } from "@oona/aura/cocreate";
import { createTraveller, type Traveller } from "@oona/aura/presence";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [organizing] as const;
const POSTS = [["Founder story", 4.2], ["Night shoot", 1.1], ["Studio tour", 2.6], ["One take", 0.8], ["Three hooks", 3.3]] as const;

export default function CocreateArrange() {
  const list = useRef<HTMLUListElement>(null);
  const agent = useRef<HTMLDivElement>(null);
  const rows = useRef<HTMLLIElement[]>([]);
  const traveller = useRef<Traveller | null>(null);
  const [sorted, setSorted] = useState(false);
  const [action, setAction] = useState("resting");

  const home = () => ({ x: list.current!.offsetWidth - 14, y: -22 });
  useEffect(() => {
    const t = (traveller.current = createTraveller(agent.current!));
    t.jump(home().x, home().y);
    return () => t.stop();
  }, []);

  async function toggle() {
    const byLift = [...rows.current].sort((a, b) => Number(b.dataset.lift) - Number(a.dataset.lift));
    setSorted(!sorted);
    setAction("organizing");
    // The DOM is reordered at once; each row then travels to its place, one after another.
    await arrange(list.current!, sorted ? rows.current : byLift, {
      onMove: (row) => void traveller.current!.to(list.current!.offsetWidth - 14, row.offsetTop + row.offsetHeight / 2),
    });
    setAction("resting");
    await traveller.current!.to(home().x, home().y);
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-5 pt-8">
      <div className="relative">
        <ul ref={list} className="flex flex-col gap-1.5" aria-label="Posts">
          {POSTS.map(([title, lift], i) => (
            <li
              key={title}
              ref={(el) => void (el && (rows.current[i] = el))}
              data-lift={lift}
              className="aura-raised flex items-center justify-between py-2.5 pr-10 pl-4 text-sm transition-shadow duration-300 data-[aura-moving]:shadow-md"
            >
              {title}
              <span className="aura-num">{lift.toFixed(1)}×</span>
            </li>
          ))}
        </ul>
        <div ref={agent} aria-hidden className="pointer-events-none absolute top-0 left-0 flex">
          <AuraAgent size={24} actions={ACTIONS} action={action} />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={toggle}>
          {sorted ? "Back to posted order" : "Sort by lift"}
        </Button>
        <span className="text-[13px] text-muted-foreground" aria-live="polite">
          {sorted ? "Sorted by lift, highest first" : "In the order they were posted"}
        </span>
      </div>
    </div>
  );
}
