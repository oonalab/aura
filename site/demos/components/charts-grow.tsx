"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraBars } from "@/lib/aura/charts";

const COMMENTS = [8, 12, 9, 15, 11, 24, 14, 10, 13, 17];

// `off` holds every bar at zero. Remove it when the chart scrolls into view or when the agent
// presents it, and the bars grow one after another.
export default function ChartsGrow() {
  const [off, setOff] = useState(false);
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <AuraBars values={COMMENTS} lit={5} off={off} label="Comments per post for ten posts. The sixth drew twice the usual." />
      <Button variant="ghost" size="sm" className="self-center" onClick={() => setOff(!off)}>
        {off ? "Present" : "Hide"}
      </Button>
    </div>
  );
}
