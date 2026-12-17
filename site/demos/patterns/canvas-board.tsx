"use client";

import { done } from "@oona/aura/actions/done";
import { editing } from "@oona/aura/actions/editing";
import { searching } from "@oona/aura/actions/searching";
import { announce } from "@oona/aura/announce";
import { meaning } from "@oona/aura/paints";
import { createTraveller, type Point, type Traveller } from "@oona/aura/presence";
import { ArrowUp } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";
import { AuraPrompt } from "@/lib/aura/prompt";
import { cn } from "@/lib/utils";

// Module constants: a new array or paint on every render would rebuild the agent.
const ACTIONS = [searching, editing, done] as const;
const PAINT = meaning();
const MARK = 36;

interface Card {
  id: string;
  column: string;
  title: string;
  detail: string;
  when: string;
}

const COLUMNS = ["Ideas", "Drafting", "Scheduled"];
const CARDS: Card[] = [
  { id: "tour", column: "Ideas", title: "Studio tour in one take", detail: "Hook: none yet", when: "Reel · 45 s" },
  { id: "mistakes", column: "Ideas", title: "Three mistakes new bakers make", detail: "Talking head, three cuts", when: "Reel · 30 s" },
  {
    id: "launch",
    column: "Drafting",
    title: "Spring menu launch",
    detail: "Caption: Our new spring menu is here, with six new bakes, all made on our sourdough starter.",
    when: "Post · draft 2",
  },
  { id: "counter", column: "Drafting", title: "Behind the counter at 6 am", detail: "Footage in, needs a cut", when: "Reel · 60 s" },
  { id: "timelapse", column: "Scheduled", title: "Sourdough timelapse", detail: "Instagram and TikTok", when: "Thu 18:00" },
  { id: "qa", column: "Scheduled", title: "Q&A: your questions", detail: "Instagram stories", when: "Sat 10:00" },
];

interface Task {
  ask: string;
  card: string;
  change: Partial<Card>;
  said: string;
  words: string[];
}

const TASKS: Task[] = [
  {
    ask: "Write a hook for the studio tour",
    card: "tour",
    change: { detail: "Hook: “Walk in with me before we open.”" },
    said: "Orbi wrote a hook for the studio tour.",
    words: ["hook", "tour", "studio"],
  },
  {
    ask: "Shorten the launch caption",
    card: "launch",
    change: { detail: "Caption: Six new spring bakes. All sourdough.", when: "Post · draft 3" },
    said: "Orbi shortened the launch caption.",
    words: ["caption", "launch", "shorten", "menu"],
  },
  {
    ask: "Move the timelapse to Friday",
    card: "timelapse",
    change: { when: "Fri 18:00" },
    said: "Orbi moved the timelapse to Friday at 18:00.",
    words: ["timelapse", "friday", "move", "sourdough"],
  },
];

/** Wait, unless the signal aborts first. Never rejects. */
const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => (clearTimeout(timer), resolve()), { once: true });
  });

/** The task whose words best match what the person typed. */
const match = (text: string) =>
  TASKS.map((task) => ({ task, hits: task.words.filter((word) => text.toLowerCase().includes(word)).length }))
    .sort((a, b) => b.hits - a.hits)
    .find(({ hits }) => hits > 0)?.task;

export default function CanvasBoard() {
  const [cards, setCards] = useState(CARDS);
  const [action, setAction] = useState("resting");
  const [working, setWorking] = useState<string | null>(null);
  const [landed, setLanded] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLSpanElement>(null);
  const home = useRef<HTMLSpanElement>(null);
  const places = useRef(new Map<string, HTMLElement>());
  const traveller = useRef<Traveller | null>(null);
  const visits = useRef(0);
  const away = useRef(false);
  const life = useRef<AbortController | null>(null);

  // Coordinates are the agent's centre, in the scene's own box.
  const at = (element: Element, corner = false): Point => {
    const box = element.getBoundingClientRect();
    const frame = root.current!.getBoundingClientRect();
    return corner
      ? { x: box.right - frame.left - 8, y: box.top - frame.top + 8 }
      : { x: box.left - frame.left + box.width / 2, y: box.top - frame.top + box.height / 2 };
  };

  // The agent lives in the prompt's mark slot. Keep it there when the layout changes.
  useEffect(() => {
    const agent = (traveller.current = createTraveller(body.current!));
    life.current = new AbortController();
    const settle = () => {
      if (!away.current) agent.jump(at(home.current!).x, at(home.current!).y);
    };
    settle();
    const watch = new ResizeObserver(settle);
    watch.observe(root.current!);
    return () => (watch.disconnect(), agent.stop(), life.current?.abort());
  }, []);

  async function visit(task: Task) {
    const mine = ++visits.current;
    const signal = life.current!.signal;
    const card = places.current.get(task.card)!;
    const title = cards.find((c) => c.id === task.card)!.title;
    away.current = true;
    setWorking(null);
    setLanded(null);
    setStatus(`Going to “${title}”`);

    // Leave home and travel to the card's corner. follow() re-asks every frame, so it lands even if the board reflows.
    setAction("searching");
    await traveller.current!.follow(() => at(card, true));
    if (mine !== visits.current) return;

    // Mark the card while it works: the beam travels round its edge.
    setAction("editing");
    setWorking(task.card);
    setStatus(`Working on “${title}”`);
    await sleep(1800, signal);
    if (mine !== visits.current) return;

    setCards((all) => all.map((c) => (c.id === task.card ? { ...c, ...task.change } : c)));
    setWorking(null);
    setLanded(task.card);
    setAction("done");
    setStatus(task.said);
    announce(task.said);
    // The mint edge is a moment: about 1.5 s, then it goes.
    await sleep(1500, signal);
    if (mine !== visits.current) return;
    setLanded(null);

    // Return. Home may have moved meanwhile, so follow it rather than going to a stored point.
    setAction("resting");
    await traveller.current!.follow(() => at(home.current!));
    if (mine !== visits.current) return;
    away.current = false;
  }

  function ask(event: FormEvent) {
    event.preventDefault();
    const task = match(draft);
    setDraft("");
    if (task) void visit(task);
    else setStatus("I can change the cards on this board. Try one of the suggestions.");
  }

  return (
    <div ref={root} className="aura-raised relative flex w-full flex-col gap-4 p-3 sm:p-4">
      <header className="flex items-baseline justify-between gap-3 px-1 pt-1">
        <h3 className="text-[15px] font-semibold">Week of 8 December</h3>
        <p className="aura-label">Content board</p>
      </header>
      <div className="grid gap-3 md:grid-cols-3">
        {COLUMNS.map((column) => (
          <section key={column} aria-label={column} className="aura-panel flex flex-col gap-2 p-2.5">
            <h4 className="aura-label flex justify-between px-1.5 pt-1 pb-1.5">
              {column}
              <span className="aura-num">{cards.filter((c) => c.column === column).length}</span>
            </h4>
            {cards
              .filter((c) => c.column === column)
              .map((card) => (
                <article
                  key={card.id}
                  ref={(el) => void (el ? places.current.set(card.id, el) : places.current.delete(card.id))}
                  data-busy={working === card.id ? "" : undefined}
                  data-aura-light={landed === card.id ? "mint" : undefined}
                  className={cn("aura-raised aura-beam flex min-h-28 flex-col gap-1.5 p-3.5 pe-10", landed === card.id && "aura-edge")}
                >
                  <h5 className="text-[14px] leading-snug font-medium">{card.title}</h5>
                  <p key={card.detail} className="aura-enter text-[13px] leading-snug text-muted-foreground">
                    {card.detail}
                  </p>
                  <p key={card.when} className="aura-enter mt-auto pt-1 font-mono text-[11px] text-muted-foreground">
                    {card.when}
                  </p>
                </article>
              ))}
          </section>
        ))}
      </div>

      <div className="flex flex-col gap-2.5">
        <AuraPrompt onSubmit={ask} mark={<span ref={home} aria-hidden className="ms-1 size-9 flex-none" />}>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            aria-label="Ask Orbi to change a card"
            placeholder="Ask Orbi to change a card"
            autoComplete="off"
          />
          <Button type="submit" size="icon" className="rounded-full" aria-label="Send" disabled={!draft.trim()}>
            <ArrowUp />
          </Button>
        </AuraPrompt>
        <div className="flex flex-wrap gap-2">
          {TASKS.map((task) => (
            <Button key={task.ask} variant="secondary" size="sm" className="rounded-full" onClick={() => void visit(task)}>
              {task.ask}
            </Button>
          ))}
        </div>
        <p role="status" className="min-h-5 px-1 text-[13px] text-muted-foreground">
          {status}
        </p>
      </div>

      {/* One agent for the whole scene. It sits in the prompt's empty mark slot until it has somewhere to go. */}
      <span ref={body} className="pointer-events-none absolute top-0 left-0 z-10">
        <AuraAgent size={MARK} actions={ACTIONS} action={action} paint={PAINT} />
      </span>
    </div>
  );
}
