"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

const RESULTS = ["Open on the result", "A question as the title", "Cut on the gesture", "Say the number", "End on the ask"];

// aura-enter runs on insertion with no script; aura-stack staggers the children by 60 ms.
export default function MotionArrive() {
  const [round, setRound] = useState(0);
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <ul key={round} className="aura-stack aura-panel flex flex-col gap-1.5 p-1.5">
        {RESULTS.map((result) => (
          <li key={result} className="aura-enter aura-raised px-4 py-2.5 text-sm">
            {result}
          </li>
        ))}
      </ul>
      <Button variant="outline" size="sm" className="self-center" onClick={() => setRound(round + 1)}>
        Find five hooks again
      </Button>
    </div>
  );
}
