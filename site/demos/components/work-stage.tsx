"use client";

import { analyzing } from "@oona/aura/actions/analyzing";
import { searching } from "@oona/aura/actions/searching";
import { thinking } from "@oona/aura/actions/thinking";
import { writing } from "@oona/aura/actions/writing";
import { ImageIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { AuraWork, type AuraWorkInfo } from "@/lib/aura/work";

const ACTIONS = [thinking, searching, writing, analyzing] as const;
const STEP_MS = 2800;
const STEPS = [
  { action: "thinking", say: "Reading the brief", thought: "The brief wants three hooks, each under ten seconds." },
  { action: "searching", say: "Finding a cover frame", thought: "Frame 212 has a clear face and room for a title." },
  { action: "writing", say: "Writing the summary", thought: "Your best four posts all open on a number." },
  { action: "analyzing", say: "Ranking three hooks", thought: "The question hook wins on saves, the number hook on reach." },
];

/** One part of the draft. It waits as dots, carries the wave while it is being made, then arrives. */
function Part({ at, step, className = "", children }: { at: number; step: number; className?: string; children: ReactNode }) {
  const pending = step <= at;
  return (
    <div key={pending ? "wait" : "real"} data-live={step === at || undefined} className={`${pending ? "aura-pending" : "aura-enter"} ${className}`}>
      {children}
    </div>
  );
}

export default function WorkStage() {
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [ms, setMs] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      const elapsed = Date.now() - startedAt;
      if (elapsed < (STEPS.length + 2) * STEP_MS) return setMs(elapsed);
      setStartedAt(Date.now());
      setMs(0);
    }, 250);
    return () => clearInterval(timer);
  }, [startedAt]);

  const step = Math.floor(ms / STEP_MS);
  const done = step >= STEPS.length;
  const work: AuraWorkInfo = done
    ? { state: "done", say: "Draft ready", startedAt, endedAt: startedAt + STEPS.length * STEP_MS, thoughts: STEPS.map((s) => s.thought) }
    : { state: "working", action: STEPS[step].action, say: STEPS[step].say, startedAt, thoughts: STEPS.slice(0, step + 1).map((s) => s.thought) };

  return (
    <article data-busy={!done || undefined} data-aura-light={done ? "mint" : undefined} aria-busy={!done} className={`aura-beam aura-raised flex w-full max-w-md flex-col gap-4 p-5 ${done ? "aura-edge" : ""}`}>
      <Part at={0} step={step} className="self-start text-lg font-semibold">Three hooks to test</Part>
      <Part at={1} step={step} className="grid aspect-[16/7] place-items-center rounded-lg bg-muted text-muted-foreground">
        <ImageIcon aria-label="Cover, frame 212" />
      </Part>
      <Part at={2} step={step} className="text-sm text-muted-foreground">Your best four posts open on a number, so the summary leads with one. The question hook is the safest second test.</Part>
      <Part at={3} step={step} className="self-start rounded-md">
        <Button size="sm">Review draft</Button>
      </Part>
      <div className="border-t pt-3">
        <AuraWork work={work} actions={ACTIONS} />
      </div>
    </article>
  );
}
