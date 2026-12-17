"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraMeter } from "@/lib/aura/meter";

// A measured value is ink. When it changes, the bar grows on the spring from where it was.
export default function MeterMeasured() {
  const [used, setUsed] = useState(18);
  return (
    <div className="aura-raised flex w-full max-w-sm flex-col gap-3 p-5">
      <div className="flex justify-between text-sm">
        <span>Posts this month</span>
        <span className="aura-num font-normal text-muted-foreground">{used} of 30</span>
      </div>
      <AuraMeter value={used / 30} label="Posts used this month" />
      <Button variant="secondary" size="sm" className="self-start" onClick={() => setUsed((u) => (u >= 30 ? 6 : u + 6))}>
        Schedule six more
      </Button>
    </div>
  );
}
