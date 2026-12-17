"use client";

import { searching } from "@oona/aura/actions/searching";
import { ArrowUp, ChevronLeft, LayoutGrid, Search } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [searching] as const;

const TIERS = [
  ["aura-glass-thin", "Thin"],
  ["aura-glass", "Regular"],
  ["aura-glass-thick", "Thick"],
  ["aura-glass-clear", "Clear"],
] as const;
type Tier = (typeof TIERS)[number][0];

// A library of cuts: real colour and hard edges under the bar, so the glass has something to show.
const CUTS: { title: string; time: string; field?: string; text?: string }[] = [
  { title: "Founder story", time: "0:42", field: "dawn" },
  { title: "Five hooks that land", time: "Script", text: "Open on the result, not the setup." },
  { title: "Studio tour", time: "0:31", field: undefined },
  { title: "Behind the cut", time: "0:58", field: "dusk" },
  { title: "Launch day", time: "0:24", field: undefined },
  { title: "Caption pass", time: "Notes", text: "Say the number in the first line." },
  { title: "Street casting", time: "0:47", field: undefined },
  { title: "Night shoot", time: "1:05", field: "dusk" },
  { title: "Colour grade", time: "1:12", field: "dusk" },
];

export default function GlassStage() {
  const [tier, setTier] = useState<Tier>("aura-glass-thin");

  return (
    <div className="flex w-full flex-col">
      <div className="relative h-[460px] overflow-hidden bg-background">
        <div className="h-full overflow-y-auto px-3 pt-3 pb-24" tabIndex={0} aria-label="Library">
          <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {CUTS.map((cut) => (
              <li key={cut.title} className="flex flex-col gap-1.5">
                {cut.text ? (
                  <div className="aura-panel grid aspect-[4/5] content-between p-3">
                    <span className="text-lg leading-tight font-semibold text-balance sm:text-2xl">{cut.text}</span>
                    <span className="aura-label text-[10px]">{cut.time}</span>
                  </div>
                ) : (
                  <div className="aura-field aura-media grid aspect-[4/5] items-end rounded-aura-panel p-2" data-field={cut.field} data-still>
                    <span className="aura-num aura-material justify-self-start rounded-full px-2 py-0.5 text-[11px]">{cut.time}</span>
                  </div>
                )}
                <span className="truncate px-1 text-sm font-medium">{cut.title}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* The floating layer: glass, a shadow, and nothing glass inside it. */}
        <header className={`${tier} absolute inset-x-3 top-3 flex h-12 items-center gap-1 rounded-full px-1.5 shadow-lg`}>
          <button type="button" aria-label="Back" className="grid size-9 place-items-center rounded-full hover:bg-foreground/10">
            <ChevronLeft className="size-4" />
          </button>
          <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">Library</span>
          <AuraAgent size={22} actions={ACTIONS} action="searching" className="mx-1" />
          <button type="button" aria-label="Search" className="grid size-9 place-items-center rounded-full hover:bg-foreground/10">
            <Search className="size-4" />
          </button>
          <button type="button" aria-label="Layout" className="grid size-9 place-items-center rounded-full hover:bg-foreground/10">
            <LayoutGrid className="size-4" />
          </button>
        </header>

        <form className={`${tier} absolute inset-x-3 bottom-3 mx-auto flex h-12 max-w-md items-center gap-2 rounded-full pr-1.5 pl-5 shadow-lg`} onSubmit={(e) => e.preventDefault()}>
          <input aria-label="Ask" placeholder="Ask about these cuts" className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground" />
          <button type="submit" aria-label="Send" className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground">
            <ArrowUp className="size-4" />
          </button>
        </form>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 border-t border-background/60 px-4 py-3">
        <span className="aura-label text-[11px]">Tier</span>
        <div
          role="group"
          aria-label="Glass tier"
          className="aura-seg relative inline-flex h-9 rounded-lg bg-muted p-[3px]"
          style={{ "--aura-seg-n": TIERS.length, "--aura-seg-i": TIERS.findIndex(([t]) => t === tier) } as CSSProperties}
        >
          {TIERS.map(([value, text]) => (
            <button
              key={value}
              type="button"
              aria-pressed={tier === value}
              onClick={() => setTier(value)}
              className="min-w-16 rounded-md px-2 text-[13px] font-medium text-foreground/60 aria-pressed:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              {text}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
