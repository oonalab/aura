"use client";

import { thinking } from "@oona/aura/actions/thinking";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [thinking] as const;

// Each size band has its own dot count and frame rate. Set `size`; never scale with CSS.
export default function Sizes() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-10">
      {[20, 64, 160].map((size) => (
        <figure key={size} className="flex flex-col items-center gap-3">
          <AuraAgent size={size} actions={ACTIONS} action="thinking" />
          <figcaption className="aura-label">{size} px</figcaption>
        </figure>
      ))}
    </div>
  );
}
