"use client";

import { useState } from "react";
import { Switch } from "@/components/ui/switch";

// `aura-switch` on shadcn's Switch: the thumb stretches while pressed and travels on the
// flow spring. It is tuned to the default size, a 16 px thumb in a 32 px track.
export default function ControlsSwitch() {
  const [on, setOn] = useState(true);
  return (
    <div className="aura-raised flex w-full max-w-xs items-center justify-between gap-4 p-4">
      <label htmlFor="ask-first" className="flex flex-col gap-0.5 text-sm">
        Ask before posting
        <span className="text-xs text-muted-foreground">{on ? "The agent waits for you" : "The agent posts on its own"}</span>
      </label>
      <Switch id="ask-first" className="aura-switch" checked={on} onCheckedChange={setOn} />
    </div>
  );
}
