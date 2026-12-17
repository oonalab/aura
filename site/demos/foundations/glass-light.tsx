"use client";

import { light } from "@oona/aura/glass";
import { useEffect } from "react";

const SHOTS = ["dawn", "dusk", undefined, "dawn", undefined, "dusk", "dawn", "dusk"];
// One pointermove listener for the whole page writes the position on the element under the pointer.
export default function GlassLight() {
  useEffect(() => light(document), []);

  return (
    <div className="aura-media relative grid h-64 w-full max-w-lg place-items-center overflow-hidden rounded-aura-tile bg-background p-5">
      <div aria-hidden className="absolute inset-0 grid grid-cols-4 gap-1.5 p-1.5">
        {SHOTS.map((field, i) => (
          <div key={i} className="aura-field aura-media rounded-lg" data-field={field} data-still />
        ))}
      </div>

      <div className="relative flex flex-wrap justify-center gap-3">
        <button type="button" className="aura-glass aura-light aura-press h-11 rounded-full px-5 text-sm font-medium shadow-lg">
          Keep this cut
        </button>
        <button type="button" className="aura-glass aura-light aura-press h-11 rounded-full px-5 text-sm font-medium shadow-lg">
          Try another
        </button>
      </div>
    </div>
  );
}
