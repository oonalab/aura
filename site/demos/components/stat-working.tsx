"use client";

import { analyzing } from "@oona/aura/actions/analyzing";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraStat } from "@/lib/aura/stat";
import { AuraWork } from "@/lib/aura/work";

const ACTIONS = [analyzing] as const;

// While the agent is still reading the number, its work sits under the tile. The verdict
// arrives as plain words when it knows.
export default function StatWorking() {
  const [run, setRun] = useState(0);
  const [read, setRead] = useState(false);
  useEffect(() => {
    setRead(false);
    const timer = setTimeout(() => setRead(true), 3200);
    return () => clearTimeout(timer);
  }, [run]);

  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-4">
      <div className="aura-raised w-full p-3">
        <AuraStat label="Average watch time" value={38} format={(n) => `${n} s`} verdict={read ? "Your best hook yet" : undefined}>
          {!read && <AuraWork work={{ state: "working", action: "analyzing", say: "Comparing with your usual" }} actions={ACTIONS} zoom="line" />}
        </AuraStat>
      </div>
      <Button variant="ghost" size="sm" onClick={() => setRun((r) => r + 1)}>
        Replay
      </Button>
    </div>
  );
}
