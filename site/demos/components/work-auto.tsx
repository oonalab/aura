"use client";

import { analyzing } from "@oona/aura/actions/analyzing";
import { searching } from "@oona/aura/actions/searching";
import { thinking } from "@oona/aura/actions/thinking";
import { writing } from "@oona/aura/actions/writing";
import { useEffect, useState } from "react";
import { AuraWork, type AuraWorkInfo } from "@/lib/aura/work";

const ACTIONS = [thinking, searching, writing, analyzing] as const;
const STEP_MS = 3000;
const STEPS = [
  { action: "thinking", say: "Reading the brief", thoughts: ["The brief wants three hooks, each under ten seconds.", "Tone is direct. No jargon."] },
  { action: "searching", say: "Finding a cover frame", thoughts: ["Frame 212 has a clear face and room for a title.", "Using it as the cover."] },
  { action: "writing", say: "Writing the summary", thoughts: ["Your best four posts all open on a number.", "Leading the summary with that."] },
  { action: "analyzing", say: "Ranking three hooks", thoughts: ["The question hook wins on saves, the number hook on reach."] },
];

/** A simulated run: one step every 3 s, a thought each second, then done; it starts again. */
function workAt(ms: number, startedAt: number): AuraWorkInfo {
  const i = Math.floor(ms / STEP_MS);
  const before = STEPS.slice(0, i).flatMap((s) => s.thoughts);
  if (i >= STEPS.length) return { state: "done", say: "Draft ready", thoughts: before, startedAt, endedAt: startedAt + STEPS.length * STEP_MS };
  const step = STEPS[i];
  return { state: "working", action: step.action, say: step.say, startedAt, thoughts: [...before, ...step.thoughts.slice(0, Math.floor((ms % STEP_MS) / 1000))] };
}

export default function WorkAuto() {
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

  // zoom="auto" is the default: nothing, then the mark, the line, the thinking, and one line when done.
  return <AuraWork work={workAt(ms, startedAt)} actions={ACTIONS} className="max-w-sm" />;
}
