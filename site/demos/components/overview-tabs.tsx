"use client";

import { useState, type CSSProperties } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const RANGES = [
  ["week", "Week", "48,204"],
  ["month", "Month", "193,880"],
  ["year", "Year", "2.1M"],
] as const;

// `aura-seg` on a stock TabsList: one thumb slides between triggers on the flow spring.
// Each panel arrives with `aura-enter`.
export default function OverviewTabs() {
  const [range, setRange] = useState("week");
  const index = RANGES.findIndex(([value]) => value === range);
  return (
    <Tabs value={range} onValueChange={setRange} className="w-full max-w-xs gap-4">
      <TabsList className="aura-seg w-full" style={{ "--aura-seg-n": RANGES.length, "--aura-seg-i": index } as CSSProperties}>
        {RANGES.map(([value, name]) => (
          <TabsTrigger key={value} value={value}>
            {name}
          </TabsTrigger>
        ))}
      </TabsList>
      {RANGES.map(([value, name, reach]) => (
        <TabsContent key={value} value={value} className="aura-enter flex flex-col gap-1 px-1">
          <span className="aura-label">Reach this {name.toLowerCase()}</span>
          <span className="aura-num text-3xl">{reach}</span>
        </TabsContent>
      ))}
    </Tabs>
  );
}
