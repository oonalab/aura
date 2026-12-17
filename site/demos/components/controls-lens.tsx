"use client";

import { Slider } from "radix-ui";
import { useState } from "react";

// `aura-lens` on a slider thumb: while held it grows and turns to clear glass, so the track
// under your finger stays visible. This uses Radix's Slider directly to reach the thumb.
export default function ControlsLens() {
  const [length, setLength] = useState([30]);
  return (
    <div className="aura-raised flex w-full max-w-xs flex-col gap-5 p-5">
      <div className="flex justify-between text-sm">
        <span id="cut-length">Cut length</span>
        <span className="aura-num font-normal">{length[0]} s</span>
      </div>
      <Slider.Root value={length} onValueChange={setLength} min={5} max={90} step={1} className="relative flex h-7 touch-none items-center select-none">
        <Slider.Track className="relative h-1.5 grow overflow-hidden rounded-full bg-muted">
          <Slider.Range className="absolute h-full bg-primary" />
        </Slider.Track>
        <Slider.Thumb aria-labelledby="cut-length" className="aura-lens block size-6 rounded-full border border-border bg-white shadow outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50" />
      </Slider.Root>
    </div>
  );
}
