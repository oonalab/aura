"use client";

import { useState, type CSSProperties } from "react";

// Each light, and the moment in an agent's work that carries it. A palette is the one place
// seven lit edges sit side by side and stay lit; in a product, one edge lands, then goes.
const LIGHTS = [
  ["cyan", "Listening", "Finding sources"],
  ["blue", "Working", "Measuring reach"],
  ["violet", "Thinking", "Planning the cut"],
  ["magenta", "Making", "Writing captions"],
  ["mint", "Done", "Three cuts ready"],
  ["amber", "Unassigned", "Free for your own meaning"],
  ["coral", "Stuck", "Cannot open the source"],
] as const;

const BLOOM = [
  ["default", "Default"],
  ["off", "Off"],
  ["soft", "Soft"],
  ["full", "Full"],
] as const;
type Bloom = (typeof BLOOM)[number][0];

export default function LightStage() {
  const [bloom, setBloom] = useState<Bloom>("default");
  const index = BLOOM.findIndex(([b]) => b === bloom);

  return (
    // data-aura-bloom scales every glow inside it; leave it off for the scheme's default.
    <div className="flex w-full max-w-3xl flex-col items-center gap-8" data-aura-bloom={bloom === "default" ? undefined : bloom}>
      <ul className="grid w-full grid-cols-2 gap-2 sm:gap-3 md:grid-cols-4">
        {LIGHTS.map(([light, state, task]) => (
          <li key={light} data-aura-light={light} className="aura-edge aura-raised flex flex-col gap-2.5 p-4">
            <span className="text-sm font-medium">{state}</span>
            <span className="text-sm text-muted-foreground">{task}</span>
            <span className="aura-label text-[11px] text-(--aura-hue-ink)">{light}</span>
          </li>
        ))}
      </ul>
      <div
        role="group"
        aria-label="Bloom"
        className="aura-seg relative inline-flex h-9 rounded-lg bg-muted p-[3px]"
        style={{ "--aura-seg-n": BLOOM.length, "--aura-seg-i": index } as CSSProperties}
      >
        {BLOOM.map(([value, text]) => (
          <button
            key={value}
            type="button"
            aria-pressed={bloom === value}
            onClick={() => setBloom(value)}
            className="min-w-16 rounded-md px-3 text-[13px] font-medium text-foreground/60 aria-pressed:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
