"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraStat } from "@/lib/aura/stat";

interface Tile {
  label: string;
  value: number;
  verdict: string;
  percent?: boolean;
}

// Two weeks of the same three numbers. Every verdict is plain words: a settled number has no light.
const WEEKS: Tile[][] = [
  [
    { label: "Reach", value: 48204, verdict: "4.2× your usual" },
    { label: "Saves", value: 1204, verdict: "in your usual range" },
    { label: "Watched", value: 0.41, verdict: "below your usual", percent: true },
  ],
  [
    { label: "Reach", value: 9870, verdict: "in your usual range" },
    { label: "Saves", value: 2316, verdict: "your best week" },
    { label: "Watched", value: 0.64, verdict: "in your usual range", percent: true },
  ],
];
const PERCENT = { style: "percent" } as const;

export default function StatStage() {
  const [week, setWeek] = useState(0);
  return (
    <section className="aura-raised flex w-full max-w-2xl flex-col gap-4 p-4 sm:p-5" aria-label="This week">
      <div className="flex items-center justify-between gap-3 px-1">
        <h2 className="text-sm font-medium">{week === 0 ? "This week" : "Last week"}</h2>
        <Button variant="ghost" size="sm" onClick={() => setWeek(1 - week)}>
          {week === 0 ? "Last week" : "This week"}
        </Button>
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        {WEEKS[week].map((tile) => (
          <AuraStat
            key={tile.label}
            label={tile.label}
            value={tile.value}
            format={tile.percent ? PERCENT : undefined}
            verdict={tile.verdict}
          />
        ))}
      </div>
    </section>
  );
}
