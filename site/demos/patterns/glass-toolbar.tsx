"use client";

import { announce } from "@oona/aura/announce";
import { light, morph, type Morph } from "@oona/aura/glass";
import { FolderPlus, Search, Share, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MEDIA, Tile } from "./glass-tiles";

const TABS = ["Photos", "Albums", "For you"];
// Glass that floats: it presses under a finger and catches the pointer's light.
const PRESSABLE = "aura-press rounded-full";

export default function GlassToolbar() {
  const [items, setItems] = useState<readonly (typeof MEDIA)[number][]>(MEDIA);
  const [tab, setTab] = useState(TABS[0]);
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<number[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const surface = useRef<Morph | null>(null);

  // One pointer listener lights every aura-light element in the scene.
  useEffect(() => {
    surface.current = morph(bar.current!);
    return light(root.current!);
  }, []);

  // The bar grows into the selection bar: one surface, two faces.
  useEffect(() => surface.current?.to(selecting ? "b" : "a"), [selecting]);
  // Face b's text changes width with the count: measure it again.
  useEffect(() => surface.current?.refresh(), [selected.length]);

  function toggleSelecting() {
    setSelecting(!selecting);
    setSelected([]);
  }

  function act(verb: string) {
    const count = selected.length;
    if (verb === "Deleted") setItems((all) => all.filter((m) => !selected.includes(m.id)));
    announce(`${verb} ${count} ${count === 1 ? "item" : "items"}.`);
    toggleSelecting();
  }

  const pick = (id: number) => setSelected((all) => (all.includes(id) ? all.filter((x) => x !== id) : [...all, id]));
  const none = selected.length === 0;
  return (
    <div ref={root} className="relative h-[600px] w-full overflow-hidden rounded-[28px] bg-background">
      {/* The scroller fades its content under both bars. The bars are its siblings, not its children. */}
      <div className="aura-scroll-edge h-full overflow-y-auto px-3 pt-[76px] pb-28">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {items.map((media) => (
            <Tile
              key={media.id}
              media={media}
              selected={selected.includes(media.id)}
              aria-pressed={selecting ? selected.includes(media.id) : undefined}
              aria-label={`${media.title}, ${media.length}`}
              onClick={() => selecting && pick(media.id)}
            />
          ))}
        </div>
      </div>

      <header className="aura-glass-thin aura-light absolute inset-x-3 top-3 z-10 flex h-13 items-center justify-between rounded-full ps-5 pe-1.5">
        <p className="text-[15px] font-semibold">{selecting ? "Select items" : "Library"}</p>
        <Button variant="ghost" size="sm" className={cn(PRESSABLE, "h-10 px-4")} onClick={toggleSelecting}>
          {selecting ? "Done" : "Select"}
        </Button>
      </header>

      <div className="absolute inset-x-3 bottom-4 z-10 flex justify-center">
        {/* aura-morph and aura-light both set transition, so the light goes on each face's inner row. */}
        <div ref={bar} className="aura-morph aura-glass rounded-full shadow-lg">
          <nav data-morph="a" aria-label="Library">
            <div className="aura-light flex items-center gap-1 p-1.5">
              {TABS.map((name) => (
                <Button
                  key={name}
                  variant="ghost"
                  aria-current={tab === name ? "page" : undefined}
                  className={cn(PRESSABLE, "h-11 px-4 text-[14px] aria-[current=page]:bg-foreground/10")}
                  onClick={() => setTab(name)}
                >
                  {name}
                </Button>
              ))}
              <Button variant="ghost" size="icon" className={cn(PRESSABLE, "size-11")} aria-label="Search">
                <Search />
              </Button>
            </div>
          </nav>
          <div data-morph="b" role="toolbar" aria-label="Selection">
            <div className="aura-light flex items-center gap-1 p-1.5 ps-5">
              <p className="me-2 text-[14px] font-medium whitespace-nowrap" aria-live="polite">
                {none ? "Tap to select" : `${selected.length} selected`}
              </p>
              <Button variant="ghost" size="icon" className={cn(PRESSABLE, "size-11")} aria-label="Share" disabled={none} onClick={() => act("Shared")}>
                <Share />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className={cn(PRESSABLE, "size-11")}
                aria-label="Add to album"
                disabled={none}
                onClick={() => act("Added to album:")}
              >
                <FolderPlus />
              </Button>
              <Button variant="ghost" size="icon" className={cn(PRESSABLE, "size-11")} aria-label="Delete" disabled={none} onClick={() => act("Deleted")}>
                <Trash2 />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
