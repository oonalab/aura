"use client";

import { Scissors } from "lucide-react";
import { Button } from "@/components/ui/button";

// Square-ish rests, round floats: the same action in a form, then on a floating glass bar.
export default function TypeCapsule() {
  return (
    <div className="grid w-full max-w-lg gap-4 sm:grid-cols-2">
      <figure className="flex flex-col items-center gap-3">
        <div className="aura-raised grid h-28 w-full place-items-center p-4">
          <Button>
            <Scissors /> Cut here
          </Button>
        </div>
        <figcaption className="aura-label">At rest · h-9 · --radius</figcaption>
      </figure>
      <figure className="flex flex-col items-center gap-3">
        <div className="aura-field aura-media grid h-28 w-full place-items-center rounded-aura-panel p-4" data-field="dusk" data-still>
          <div className="aura-glass-thin rounded-full p-1 shadow-lg">
            <Button variant="ghost" className="h-11 rounded-full px-5">
              <Scissors /> Cut here
            </Button>
          </div>
        </div>
        <figcaption className="aura-label">Floating · h-11 · pill</figcaption>
      </figure>
    </div>
  );
}
