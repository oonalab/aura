"use client";

import { morph, type Morph } from "@oona/aura/glass";
import { Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const SHOTS = ["dawn", "dusk", undefined, "dawn", undefined, "dusk", "dawn", "dusk"];
const ITEMS = ["Reel from an idea", "Reel from footage", "Track a posted reel"];

export default function GlassMorph() {
  const ref = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [m, setM] = useState<Morph | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => setM(morph(ref.current!)), []);

  // Focus, aria-expanded and Escape are yours; morph() resizes and makes the hidden face inert.
  const show = (next: boolean) => {
    m?.to(next ? "b" : "a");
    setOpen(next);
    if (next) ref.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    else opener.current?.focus();
  };

  return (
    <div className="relative h-72 w-full max-w-lg overflow-hidden rounded-aura-tile bg-background">
      <div aria-hidden className="absolute inset-0 grid grid-cols-4 gap-1.5 p-1.5">
        {SHOTS.map((field, i) => (
          <div key={i} className="aura-field aura-media rounded-lg" data-field={field} data-still />
        ))}
      </div>

      <div ref={ref} className="aura-morph aura-glass absolute bottom-4 left-4 rounded-3xl shadow-lg" onKeyDown={(e) => e.key === "Escape" && open && show(false)}>
        <button ref={opener} data-morph="a" type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => show(true)} className="flex h-11 items-center gap-2 px-5 text-sm font-medium">
          <Plus className="size-4" /> New
        </button>
        <div data-morph="b" role="menu" className="flex flex-col p-1.5">
          {ITEMS.map((item) => (
            <button key={item} type="button" role="menuitem" onClick={() => show(false)} className="rounded-2xl px-4 py-2.5 text-left text-sm hover:bg-foreground/10 focus-visible:bg-foreground/10 focus-visible:outline-none">
              {item}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
