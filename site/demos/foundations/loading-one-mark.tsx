"use client";

import { creating } from "@oona/aura/actions/creating";
import { useEffect, useState } from "react";
import { AuraWork } from "@/lib/aura/work";

const ACTIONS = [creating] as const;
const TILES = 6;
const TILE_MS = 900;
const TITLES = ["Open on the problem", "The two second rule", "Studio tour", "Cut the first line", "Three hooks, tested", "Post at seven"];

// Six covers, one job: six fills and one mark, never six marks.
export default function LoadingOneMark() {
  const [{ made, startedAt }, setRun] = useState(() => ({ made: 0, startedAt: Date.now() }));
  useEffect(() => {
    const timer = setInterval(() => {
      setRun((run) => (run.made <= TILES + 2 ? { ...run, made: run.made + 1 } : { made: 0, startedAt: Date.now() }));
    }, TILE_MS);
    return () => clearInterval(timer);
  }, []);

  const done = made >= TILES;
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <AuraWork actions={ACTIONS} zoom="line" work={{ state: done ? "done" : "working", action: "creating", say: done ? "Six covers ready" : "Making six covers", startedAt, endedAt: done ? startedAt + TILES * TILE_MS : undefined }} />
      <ul aria-busy={!done} className="grid grid-cols-3 gap-2">
        {Array.from({ length: TILES }, (_, i) => (
          // A finished cover is real content on the raised fill, so it reads against the stage.
          <li
            key={`${i}${i < made}`}
            data-live={i === made || undefined}
            className={`${i < made ? "aura-enter bg-background" : "aura-pending"} flex aspect-square flex-col justify-between rounded-lg p-2.5`}
          >
            <span className="aura-label">Cover {i + 1}</span>
            <span className="text-[13px] font-medium leading-tight">{TITLES[i]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
