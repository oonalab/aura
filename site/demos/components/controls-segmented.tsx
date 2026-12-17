"use client";

import { useState, type CSSProperties } from "react";

const VIEWS = ["Board", "List", "Calendar"] as const;

// `aura-seg` on any row of equal-width options. `--aura-seg-n` is how many, `--aura-seg-i`
// the selected one from 0. The thumb is one piece that slides on the flow spring.
export default function ControlsSegmented() {
  const [view, setView] = useState<(typeof VIEWS)[number]>("Board");
  return (
    <div className="aura-raised w-full max-w-xs p-4">
      <div
        role="group"
        aria-label="View"
        className="aura-seg grid h-9 grid-cols-3 rounded-lg bg-muted p-[3px]"
        style={{ "--aura-seg-n": VIEWS.length, "--aura-seg-i": VIEWS.indexOf(view) } as CSSProperties}
      >
        {VIEWS.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={view === name}
            onClick={() => setView(name)}
            className="rounded-md text-sm font-medium text-muted-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-pressed:text-foreground"
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
