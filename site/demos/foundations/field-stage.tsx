"use client";

import { thinking } from "@oona/aura/actions/thinking";
import { ArrowUp } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [thinking] as const;
const WORLDS = [
  ["spectrum", "Spectrum"],
  ["dawn", "Dawn"],
  ["dusk", "Dusk"],
  ["quiet", "Quiet"],
] as const;
type World = (typeof WORLDS)[number][0];

export default function FieldStage() {
  const [world, setWorld] = useState<World>("spectrum");
  const quiet = world === "quiet";

  return (
    // Vivid: aura-field + aura-media, a fixed world with white ink. Quiet: a wash on your theme.
    <section
      className={`aura-field grid min-h-[460px] w-full place-items-center p-6 ${quiet ? "" : "aura-media"}`}
      data-field={world === "dawn" || world === "dusk" ? world : undefined}
      data-quiet={quiet || undefined}
    >
      <div className="flex w-full max-w-md flex-col items-center gap-6">
        <AuraAgent size={88} actions={ACTIONS} action="thinking" />
        <form className="aura-glass flex h-13 w-full items-center gap-2 rounded-full pr-1.5 pl-5 shadow-lg" onSubmit={(e) => e.preventDefault()}>
          <input aria-label="Ask" placeholder="What should we make this week?" className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground" />
          <button type="submit" aria-label="Send" className="grid size-10 place-items-center rounded-full bg-primary text-primary-foreground">
            <ArrowUp className="size-4" />
          </button>
        </form>
        <div
          role="group"
          aria-label="Field"
          className="aura-seg aura-glass-thin relative inline-flex h-10 rounded-full p-[3px] shadow-sm [&::before]:rounded-full"
          style={{ "--aura-seg-n": WORLDS.length, "--aura-seg-i": WORLDS.findIndex(([w]) => w === world) } as CSSProperties}
        >
          {WORLDS.map(([value, text]) => (
            <button
              key={value}
              type="button"
              aria-pressed={world === value}
              onClick={() => setWorld(value)}
              className="min-w-17 rounded-full px-3 text-[13px] font-medium text-foreground/70 aria-pressed:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              {text}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
