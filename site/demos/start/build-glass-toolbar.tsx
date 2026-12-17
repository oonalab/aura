"use client";

import { Bold, Italic, Sparkles } from "lucide-react";

const SHOTS = ["Wide, the finished room", "Through the door", "The desk at golden hour", "Close on the lamp", "Hands on the keyboard", "Back out, wide"];
// The spectrum field is the default, so it needs no data-field.
const FIELDS = ["dawn", undefined, "dusk"];
const TOOLS = [
  { Icon: Bold, name: "Bold" },
  { Icon: Italic, name: "Italic" },
  { Icon: Sparkles, name: "Ask Orbi" },
];

// Glass floats over content that keeps scrolling under it. The scroller dissolves at the edge.
export default function BuildGlassToolbar() {
  return (
    <div className="relative h-72 w-full max-w-sm overflow-hidden rounded-aura-tile bg-background">
      <ul className="aura-scroll-edge flex h-full flex-col gap-2 overflow-y-auto px-3 pt-3 pb-20" tabIndex={0} aria-label="Shot list">
        {SHOTS.map((shot, i) => (
          <li key={shot} className="flex items-center gap-3">
            <span className="aura-field aura-media h-12 w-16 shrink-0 rounded-md" data-field={FIELDS[i % 3]} data-still />
            <span className="text-sm">{shot}</span>
          </li>
        ))}
      </ul>
      <div role="toolbar" aria-label="Format" className="aura-glass absolute inset-x-0 bottom-3 mx-auto flex w-fit gap-1 rounded-full p-1.5 shadow-lg">
        {TOOLS.map(({ Icon, name }) => (
          <button
            key={name}
            type="button"
            aria-label={name}
            className="aura-press grid size-10 place-items-center rounded-full hover:bg-foreground/[0.06] focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <Icon className="size-4" />
          </button>
        ))}
      </div>
    </div>
  );
}
