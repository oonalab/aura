"use client";

import { Pause, Scissors, Type } from "lucide-react";

const TOOLS = [
  { Icon: Pause, name: "Pause" },
  { Icon: Scissors, name: "Cut here" },
  { Icon: Type, name: "Captions" },
];

const SHOTS = ["dawn", "dusk", undefined, "dawn", undefined, "dusk", "dawn", "dusk"];
// aura-press on the pill: pressing any button inside sinks the whole pill, then it springs back.
export default function GlassPress() {
  return (
    <div className="relative grid h-64 w-full max-w-lg place-items-end justify-center overflow-hidden rounded-aura-tile bg-background p-5">
      <div aria-hidden className="absolute inset-0 grid grid-cols-4 gap-1.5 p-1.5">
        {SHOTS.map((field, i) => (
          <div key={i} className="aura-field aura-media rounded-lg" data-field={field} data-still />
        ))}
      </div>

      <div className="aura-glass-thin aura-press relative flex h-11 items-center gap-1 rounded-full px-1.5 shadow-lg">
        {TOOLS.map(({ Icon, name }) => (
          <button key={name} type="button" aria-label={name} className="grid size-9 place-items-center rounded-full hover:bg-foreground/10">
            <Icon className="size-4" />
          </button>
        ))}
      </div>
    </div>
  );
}
