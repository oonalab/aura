"use client";

import type { CSSProperties } from "react";

// Five stops replace the spectrum. Point them at your own tokens, per product or per element.
const TIDE = {
  "--aura-c1": "var(--aura-mint)",
  "--aura-c2": "var(--aura-cyan)",
  "--aura-c3": "var(--aura-blue)",
  "--aura-c4": "var(--aura-cyan)",
  "--aura-c5": "var(--aura-mint)",
} as CSSProperties;

export default function LightBeamColours() {
  return (
    <div data-busy data-strength="standard" style={TIDE} className="aura-beam aura-raised flex w-full max-w-sm flex-col gap-1 p-5">
      <span className="aura-label">Library</span>
      <span className="text-base font-semibold">Sorting 12 clips by scene</span>
    </div>
  );
}
