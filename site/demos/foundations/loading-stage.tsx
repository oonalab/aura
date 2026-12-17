"use client";

import { writing } from "@oona/aura/actions/writing";
import { useEffect, useState } from "react";
import { AuraWork } from "@/lib/aura/work";

const ACTIONS = [writing] as const;
const ROWS = ["Studio tour", "Before and after", "One take"] as const;
const LOOP_MS = 14_000;
const FETCH_MS = 1600;
const AGENT_MS = 10_000;

// Left, a plain fetch: the fill alone, no mark, no words. Right, an agent on it: the mark,
// then the line, then the thinking, folding to one line when done.
export default function LoadingStage() {
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [ms, setMs] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      const elapsed = Date.now() - startedAt;
      if (elapsed < LOOP_MS) return setMs(elapsed);
      setStartedAt(Date.now());
      setMs(0);
    }, 250);
    return () => clearInterval(timer);
  }, [startedAt]);

  const fetched = ms > FETCH_MS;
  const done = ms > AGENT_MS;
  const thoughts = ["Your best four posts open on a number.", "Leading with the number.", "Trimming four words from hook two."].slice(0, Math.floor(ms / 3000));

  return (
    <div className="grid w-full max-w-3xl gap-6 md:grid-cols-2">
      <section aria-busy={!fetched} className="aura-raised flex flex-col gap-2 p-5">
        <span className="aura-label">A fetch</span>
        {ROWS.map((row) => (
          <span key={`${row}${fetched}`} className={`${fetched ? "aura-enter" : "aura-pending"} self-start text-sm`}>{row}</span>
        ))}
      </section>
      <section aria-busy={!done} data-busy={!done || undefined} className="aura-beam aura-raised flex flex-col gap-3 p-5">
        <span className="aura-label">An agent</span>
        <p key={String(done)} data-live={!done || undefined} className={`${done ? "aura-enter" : "aura-pending"} text-sm`}>
          Lead with the number. Test the question hook second.
        </p>
        <AuraWork
          actions={ACTIONS}
          work={done ? { state: "done", say: "Summary ready", thoughts, startedAt, endedAt: startedAt + AGENT_MS } : { state: "working", action: "writing", say: "Writing the summary", thoughts, startedAt }}
        />
      </section>
    </div>
  );
}
