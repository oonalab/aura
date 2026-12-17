"use client";

import { analyzing } from "@oona/aura/actions/analyzing";
import { done } from "@oona/aura/actions/done";
import { announce } from "@oona/aura/announce";
import { createTraveller, type Traveller } from "@oona/aura/presence";
import { useEffect, useRef, useState } from "react";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [analyzing, done] as const;
const CARDS = [
  { title: "Studio tour", kind: "Reel · 0:32", state: "Posted", stat: "48.2K", label: "reach", note: "Holds 71% to the end, twice your usual." },
  { title: "Founder story", kind: "Reel · 0:58", state: "Posted", stat: "12.9K", label: "reach", note: "Viewers leave at 0:06, before the hook lands." },
  { title: "Night shoot", kind: "Carousel · 6", state: "Draft", stat: "—", label: "not posted", note: "Your carousels do best on Thursday evenings." },
];
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A point on an element, in the scene's own box: where a traveller's coordinates live. */
function local(scene: HTMLElement, target: Element, fx: number, fy: number) {
  const a = target.getBoundingClientRect();
  const b = scene.getBoundingClientRect();
  return { x: a.left - b.left + a.width * fx, y: a.top - b.top + a.height * fy };
}

export default function PresenceStage() {
  const scene = useRef<HTMLDivElement>(null);
  const agent = useRef<HTMLDivElement>(null);
  const home = useRef<HTMLSpanElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const traveller = useRef<Traveller | null>(null);
  const run = useRef(0);
  const [away, setAway] = useState(false);
  const [action, setAction] = useState("resting");
  const [busy, setBusy] = useState<number | null>(null);
  const [notes, setNotes] = useState<number[]>([]);

  useEffect(() => {
    traveller.current = createTraveller(agent.current!);
    return () => {
      run.current++;
      traveller.current?.stop();
    };
  }, []);

  async function visit(index: number) {
    const token = ++run.current;
    const t = traveller.current!;
    const stale = () => token !== run.current;
    // Leave home: the mark in the composer empties as the agent sets off from it.
    if (!away) {
      const start = local(scene.current!, home.current!, 0.5, 0.5);
      t.jump(start.x, start.y);
    }
    setAway(true);
    setAction("analyzing");
    setBusy(index);
    // Follow, not to: the cards may reflow while it travels. Stop on the corner, never on the content.
    await t.follow(() => local(scene.current!, cards.current[index]!, 1, 0));
    if (stale()) return;
    await wait(1600);
    if (stale()) return;
    setBusy(null);
    setAction("done");
    setNotes((all) => (all.includes(index) ? all : [...all, index]));
    announce(`${CARDS[index].title}: ${CARDS[index].note}`);
    await wait(1400);
    if (stale()) return;
    setAction("resting");
    await t.follow(() => local(scene.current!, home.current!, 0.5, 0.5));
    if (!stale()) setAway(false);
  }

  return (
    <div ref={scene} className="relative flex w-full max-w-3xl flex-col gap-4">
      <div className="flex items-baseline justify-between gap-3 px-1">
        <span className="text-sm font-semibold">This week</span>
        <span className="aura-label">3 posts</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {CARDS.map((card, i) => (
          <button
            key={card.title}
            ref={(el) => void (cards.current[i] = el)}
            type="button"
            onClick={() => visit(i)}
            aria-label={`Ask about ${card.title}`}
            data-busy={busy === i ? "" : undefined}
            className="aura-raised aura-beam relative flex min-h-36 flex-col gap-3 p-4 text-left outline-none transition-shadow hover:shadow-sm focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <span className="flex items-center justify-between gap-2">
              <span className="aura-label">{card.state}</span>
              <span className="text-xs text-muted-foreground">{card.kind}</span>
            </span>
            <span className="font-medium">{card.title}</span>
            <span className="mt-auto flex items-baseline gap-1.5">
              <span className="aura-num text-xl">{card.stat}</span>
              <span className="text-xs text-muted-foreground">{card.label}</span>
            </span>
            {notes.includes(i) && <span className="aura-enter border-t pt-2.5 text-[13px] leading-snug text-muted-foreground">{card.note}</span>}
          </button>
        ))}
      </div>
      <div className="aura-raised mt-2 flex items-center gap-3 rounded-full py-2.5 pr-5 pl-3">
        <span ref={home} className={away ? "opacity-0" : "transition-opacity duration-300"}>
          <AuraAgent size={24} />
        </span>
        <span className="truncate text-sm text-muted-foreground">Pick a post and ask what happened</span>
      </div>
      <div
        ref={agent}
        aria-hidden
        className={`aura-glass-thin pointer-events-none absolute top-0 left-0 flex rounded-full p-1.5 shadow-md ${away ? "" : "invisible"}`}
      >
        <AuraAgent size={24} actions={ACTIONS} action={action} />
      </div>
    </div>
  );
}
