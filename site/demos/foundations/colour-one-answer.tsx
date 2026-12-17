"use client";

import { Button } from "@/components/ui/button";

const DAYS = [0.42, 0.55, 0.38, 0.92, 0.5, 0.46, 0.6];

function Week({ lit }: { lit: "one" | "all" }) {
  return (
    <div className="aura-raised flex flex-col gap-4 p-4">
      <div className="flex items-end gap-1.5" style={{ height: 96 }}>
        {DAYS.map((v, i) => (
          <i
            key={i}
            // Do: grey bars and one lit bar, the one the agent found. Do not: every bar lit, so none is.
            className={`flex-1 rounded-t-sm ${lit === "all" || i === 3 ? "aura-grad-live" : "bg-muted"}`}
            style={{ height: `${v * 100}%` }}
          />
        ))}
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="aura-label">Thursday beat your usual</span>
        <Button size="sm" className={lit === "all" ? "aura-grad-spectrum text-white" : ""}>
          Repeat it
        </Button>
      </div>
    </div>
  );
}

export default function ColourOneAnswer() {
  return (
    <div className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
      <figure className="flex flex-col gap-2">
        <Week lit="one" />
        <figcaption className="text-sm">
          <b>Do.</b> <span className="text-muted-foreground">Grey first. The agent lights the bar it found; the button that commits takes your accent.</span>
        </figcaption>
      </figure>
      <figure className="flex flex-col gap-2">
        <Week lit="all" />
        <figcaption className="text-sm">
          <b>Do not.</b> <span className="text-muted-foreground">Colour everywhere, including a gradient button.</span>
        </figcaption>
      </figure>
    </div>
  );
}
