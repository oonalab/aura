"use client";

import { analyzing } from "@oona/aura/actions/analyzing";
import { notice, type Notice } from "@oona/aura/cocreate";
import { createTraveller, type Traveller } from "@oona/aura/presence";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [analyzing] as const;
const POSTS = [["Founder story", "4.2×"], ["Night shoot", "1.1×"], ["Studio tour", "2.6×"], ["One take", "0.8×"], ["Three hooks", "3.3×"]];

export default function CocreateNotice() {
  const scene = useRef<HTMLDivElement>(null);
  const agent = useRef<HTMLDivElement>(null);
  const rows = useRef<HTMLLIElement[]>([]);
  const near = useRef<Notice | null>(null);
  const traveller = useRef<Traveller | null>(null);
  const [action, setAction] = useState("resting");

  useEffect(() => {
    // Slow on purpose: at full speed the parting is over before anyone sees it.
    const t = (traveller.current = createTraveller(agent.current!, {
      stiffness: 26,
      damping: 11,
      onFrame: (x, y) => {
        const box = scene.current!.getBoundingClientRect();
        near.current?.at({ x: box.left + x, y: box.top + y });
      },
    }));
    t.jump(scene.current!.offsetWidth - 16, -20);
    return () => t.stop();
  }, []);

  async function play() {
    const t = traveller.current!;
    near.current = notice(rows.current, { reach: 56 }); // measured now, once
    setAction("analyzing");
    const last = rows.current[3];
    await t.to(scene.current!.offsetWidth - 16, last.offsetTop + last.offsetHeight / 2);
    await t.to(scene.current!.offsetWidth - 16, -20);
    near.current.clear();
    setAction("resting");
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-5 pt-6">
      <div ref={scene} className="relative">
        <ul className="flex flex-col gap-1.5">
          {POSTS.map(([title, lift], i) => (
            <li
              key={title}
              ref={(el) => void (el && (rows.current[i] = el))}
              // Each row gets --aura-near, 0 to 1. What it does with it is plain CSS.
              className="aura-raised flex translate-x-[calc(var(--aura-near,0)*-18px)] items-center justify-between py-2.5 pr-12 pl-4 text-sm motion-reduce:translate-x-0"
            >
              {title}
              <span className="aura-num">{lift}</span>
            </li>
          ))}
        </ul>
        <div ref={agent} aria-hidden className="pointer-events-none absolute top-0 left-0 flex">
          <AuraAgent size={28} actions={ACTIONS} action={action} />
        </div>
      </div>
      <Button variant="outline" size="sm" className="self-start" onClick={play}>
        Send the agent down the list
      </Button>
    </div>
  );
}
