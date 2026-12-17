"use client";

import { done } from "@oona/aura/actions/done";
import { thinking } from "@oona/aura/actions/thinking";
import { waiting } from "@oona/aura/actions/waiting";
import { writing } from "@oona/aura/actions/writing";
import { announce } from "@oona/aura/announce";
import { meaning } from "@oona/aura/paints";
import { createTraveller, type Traveller } from "@oona/aura/presence";
import { caretPoint, write } from "@oona/aura/presence/moves";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [thinking, writing, waiting, done] as const;
const PAINT = meaning();
const SIZE = 22;
const LINE = " Then cut to the desk at golden hour, the one shot people asked about last week.";

type Phase = "thinking" | "writing" | "waiting" | "done" | "resting";

/** A script the agent adds to. It rides the caret as it writes; the new line is not yours until you keep it. */
export default function IntroDoc() {
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLSpanElement>(null);
  const added = useRef<HTMLSpanElement>(null);
  const agent = useRef<Traveller | null>(null);
  const [phase, setPhase] = useState<Phase>("thinking");
  const [owner, setOwner] = useState<"agent" | "you">("agent");
  const [run, setRun] = useState(0);

  // Viewport point to the root's own box, nudged so the agent sits just past the last letter.
  const local = (p: { x: number; y: number }) => {
    const box = root.current!.getBoundingClientRect();
    return { x: p.x - box.left + SIZE / 2 + 2, y: p.y - box.top };
  };

  useEffect(() => {
    const el = body.current;
    const target = added.current;
    if (!el || !target || !root.current) return;
    agent.current ??= createTraveller(el, { stiffness: 140, damping: 20 });
    const traveller = agent.current;
    const stop = new AbortController();
    target.textContent = "";
    setOwner("agent");
    setPhase("thinking");
    traveller.jump(root.current.clientWidth - 28, 28);

    (async () => {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      if (stop.signal.aborted) return;
      const start = local(caretPoint(target.parentElement!));
      await traveller.to(start.x, start.y);
      setPhase("writing");
      await write(target, LINE, { speed: 40, signal: stop.signal, onStep: (caret) => void traveller.to(local(caret).x, local(caret).y) });
      if (stop.signal.aborted) return;
      setPhase("waiting");
      announce("Orbi added a line to the script. Keep it or undo it.");
    })();
    return () => stop.abort();
  }, [run]);

  function decide(keep: boolean) {
    if (keep) setOwner("you");
    else if (added.current) added.current.textContent = "";
    setPhase("done");
    announce(keep ? "Kept. The line is yours." : "Undone.");
  }

  // After a decision, start the next suggestion.
  useEffect(() => {
    if (phase !== "done") return;
    const timer = setTimeout(() => setRun((r) => r + 1), 2600);
    return () => clearTimeout(timer);
  }, [phase]);

  return (
    <div ref={root} className="absolute inset-0 flex flex-col">
      <article className="min-h-0 flex-1 overflow-y-auto px-5 py-5 text-[14px] leading-relaxed sm:px-8 sm:text-[15px]">
        <p className="mb-1 text-lg font-semibold tracking-tight">Studio tour</p>
        <p className="mb-3 text-muted-foreground">Script · 45 seconds · Draft 2</p>
        <p className="mb-3">Open on the finished room, wide, before anything is explained.</p>
        <p>
          Walk the camera through the door so the viewer arrives with you.
          <span ref={added} data-owner={owner === "agent" ? "agent" : undefined} className="aura-owner-text" />
        </p>
      </article>
      <div className="flex flex-none items-center justify-between gap-2 border-t border-border/70 px-4 py-2.5">
        <span role="status" className="aura-label truncate text-[11px]">
          {phase === "waiting" ? "Orbi suggested a line" : phase === "writing" ? "Orbi is writing" : phase === "done" ? "Saved" : "Orbi is reading"}
        </span>
        <span className="flex gap-2">
          <Button size="sm" variant="ghost" disabled={phase !== "waiting"} onClick={() => decide(false)}>
            Undo
          </Button>
          <Button size="sm" disabled={phase !== "waiting"} onClick={() => decide(true)}>
            Keep
          </Button>
        </span>
      </div>
      <span ref={body} aria-hidden className="pointer-events-none absolute top-0 left-0 z-10">
        <AuraAgent size={SIZE} actions={ACTIONS} action={phase} paint={PAINT} />
      </span>
    </div>
  );
}
