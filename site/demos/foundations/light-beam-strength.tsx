"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

const STRENGTHS = ["quiet", "standard", "vivid"] as const;
type Strength = (typeof STRENGTHS)[number];

// data-strength sets how much light spills in and blooms out. The hairline always shows.
// One turning beam per view, so the comparison switches one surface.
export default function LightBeamStrength() {
  const [strength, setStrength] = useState<Strength>("quiet");
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-5">
      <div data-busy data-strength={strength} className="aura-beam aura-raised flex w-full flex-col gap-1 p-5">
        <span className="aura-label">{strength}</span>
        <span className="text-sm">Drafting the cut</span>
      </div>
      <div role="group" aria-label="Strength" className="flex gap-1">
        {STRENGTHS.map((s) => (
          <Button key={s} size="sm" variant={s === strength ? "secondary" : "ghost"} aria-pressed={s === strength} onClick={() => setStrength(s)}>
            {s}
          </Button>
        ))}
      </div>
    </div>
  );
}
