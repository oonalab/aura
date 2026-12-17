"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraNumber } from "@/lib/aura/number";

// A function formats a number your way and still rolls. A string is shown as written.
const times = (n: number) => `${n.toFixed(1)}×`;

export default function NumberOwnFormat() {
  const [lift, setLift] = useState(4.2);
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex items-baseline gap-6">
        <AuraNumber value={lift} format={times} className="text-5xl" />
        <AuraNumber value="+38%" className="text-2xl text-muted-foreground" />
      </div>
      <Button variant="secondary" size="sm" onClick={() => setLift((n) => (n > 6 ? 1.8 : n + 1.3))}>
        Next post
      </Button>
    </div>
  );
}
