"use client";

import { done } from "@oona/aura/actions/done";
import { planning } from "@oona/aura/actions/planning";
import { researching } from "@oona/aura/actions/researching";
import { writing } from "@oona/aura/actions/writing";
import { meaning } from "@oona/aura/paints";
import { createTraveller, type Traveller } from "@oona/aura/presence";
import { useEffect, useRef, useState } from "react";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [writing, researching, planning, done] as const;
const PAINT = meaning();
const SIZE = 28;

const COLUMNS = [
  { title: "Ideas", cards: [{ id: "qa", title: "Q&A: lighting on a budget", note: "Idea" }] },
  {
    title: "Drafting",
    cards: [
      { id: "tour", title: "Studio tour", note: "Script, 3 shots" },
      { id: "desk", title: "Desk setup in 30 s", note: "Rough cut" },
    ],
  },
  { title: "Scheduled", cards: [{ id: "ba", title: "Before and after", note: "Tue 9 am" }] },
];

// What the agent does at each card: the action it takes, what it says, the note it leaves.
const VISITS = [
  { id: "tour", action: "writing", says: "Rewriting the hook", note: "Hook rewritten" },
  { id: "qa", action: "researching", says: "Reading similar posts", note: "3 like it lifted 2.1×" },
  { id: "ba", action: "planning", says: "Finding a better slot", note: "Moved to Thu 6 pm" },
] as const;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A content board. The agent leaves its corner, travels to each card it changes, then goes home. */
export default function IntroBoard() {
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLSpanElement>(null);
  const cards = useRef(new Map<string, HTMLElement>());
  const [action, setAction] = useState("resting");
  const [says, setSays] = useState("Waiting for the next job");
  const [changed, setChanged] = useState<Record<string, string>>({});
  const [at, setAt] = useState<string | null>(null);
  const [offered, setOffered] = useState(false);

  useEffect(() => {
    const box = root.current;
    const el = body.current;
    if (!box || !el) return;
    const agent: Traveller = createTraveller(el, { stiffness: 120, damping: 18 });
    const home = () => ({ x: box.clientWidth - 30, y: box.clientHeight - 30 });
    // A card's top-right corner, in the board's own box. Read every frame, so a resize mid-trip is fine.
    const corner = (id: string) => () => {
      const card = cards.current.get(id);
      if (!card) return null;
      const a = card.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      return { x: a.right - b.left - 8, y: a.top - b.top + 8 };
    };
    let live = true;
    agent.jump(home().x, home().y);

    (async () => {
      while (live) {
        setChanged({});
        setOffered(false);
        await wait(1400);
        for (const visit of VISITS) {
          if (!live) return;
          setAction("resting");
          setSays(`Going to ${visit.id === "qa" ? "an idea" : "a card"}`);
          await agent.follow(corner(visit.id));
          if (!live) return;
          setAt(visit.id);
          setAction(visit.action);
          setSays(visit.says);
          await wait(2200);
          setChanged((c) => ({ ...c, [visit.id]: visit.note }));
          setAction("done");
          await wait(900);
          setAt(null);
        }
        // All three offers light at once, so they breathe in step.
        setOffered(true);
        setSays("Three cards changed. Yours to keep.");
        await agent.follow(home);
        setAction("resting");
        await wait(4200);
      }
    })();
    return () => {
      live = false;
      agent.stop();
    };
  }, []);

  return (
    <div ref={root} className="absolute inset-0 flex flex-col">
      <div className="grid min-h-0 flex-1 grid-cols-3 gap-2 p-3 sm:gap-3 sm:p-4">
        {COLUMNS.map((column) => (
          <section key={column.title} aria-label={column.title} className="aura-panel flex min-w-0 flex-col gap-2 p-2 sm:p-2.5">
            <p className="aura-label truncate px-1 pt-1 text-[10px] sm:text-[11px]">{column.title}</p>
            {column.cards.map((card) => (
              <article
                key={card.id}
                ref={(el) => {
                  if (el) cards.current.set(card.id, el);
                }}
                // The beam turns on the card the agent is working on, and breathes on each change it offers.
                data-busy={at === card.id || (offered && changed[card.id]) ? "" : undefined}
                data-beam={at === card.id ? undefined : "breathe"}
                className="aura-raised aura-beam flex flex-col gap-1 p-2 text-[12px] leading-snug sm:p-3 sm:text-[13px]"
              >
                <span className="font-medium">{card.title}</span>
                <span className="text-[11px] text-muted-foreground sm:text-xs">
                  {changed[card.id] ?? (at === card.id ? "Orbi is here…" : card.note)}
                </span>
              </article>
            ))}
          </section>
        ))}
      </div>
      <p role="status" className="aura-label flex-none truncate border-t border-border/70 px-4 py-3 text-[11px]">
        Orbi · {says}
      </p>
      <span ref={body} aria-hidden className="pointer-events-none absolute top-0 left-0 z-10">
        <AuraAgent size={SIZE} actions={ACTIONS} action={action} paint={PAINT} />
      </span>
    </div>
  );
}
