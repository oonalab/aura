"use client";

import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { MEDIA } from "./glass-tiles";

const FRAME = MEDIA[5];
const LENGTH = 130;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

// While the thumb is held it grows and turns to clear glass, so the frame under the finger
// stays visible. aura-lens goes on the stock shadcn thumb through its data-slot.
export default function GlassLens() {
  const [at, setAt] = useState(42);
  return (
    <div className={cn("aura-media relative aspect-video w-full max-w-xl overflow-hidden rounded-3xl", FRAME.look)}>
      <i aria-hidden className={cn("absolute", FRAME.shape)} />
      <div className="aura-glass absolute inset-x-3 bottom-3 flex h-14 items-center gap-4 rounded-full px-5">
        <span className="aura-num w-9 text-[13px]">{clock(at)}</span>
        <Slider
          value={[at]}
          max={LENGTH}
          step={1}
          onValueChange={([value]) => setAt(value)}
          aria-label="Position in the video"
          className="[&_[data-slot=slider-thumb]]:aura-lens [&_[data-slot=slider-thumb]]:size-5"
        />
        <span className="aura-num w-9 text-right text-[13px] text-muted-foreground">{clock(LENGTH)}</span>
      </div>
    </div>
  );
}
