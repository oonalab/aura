"use client";

import { creating } from "@oona/aura/actions/creating";
import { done } from "@oona/aura/actions/done";
import { editing } from "@oona/aura/actions/editing";
import { meaning } from "@oona/aura/paints";
import { handOff, spawn } from "@oona/aura/presence/moves";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [creating, editing, done] as const;
// One paint per agent: a paint remembers the colour it is fading from.
const SCOUT_PAINT = meaning();
const EDITOR_PAINT = meaning();
const IDEAS = ["Bake-along: focaccia in 20 minutes", "What 6 am looks like here", "Rating your sourdough photos"];
// While a row is empty it takes the pending fill; once filled it is a panel item.
const ROW = "aura-panel data-[aura-ghost]:aura-pending flex h-11 items-center px-3 text-[13px]";

export default function CanvasTwoAgents() {
  const ideas = useRef<HTMLUListElement>(null);
  const plan = useRef<HTMLUListElement>(null);
  const scoutMark = useRef<HTMLSpanElement>(null);
  const [scout, setScout] = useState("resting");
  const [editor, setEditor] = useState("resting");
  const [step, setStep] = useState<"start" | "found" | "handed">("start");

  async function find() {
    // The rows are in the page first, empty and at their final size, so nothing shifts.
    const rows = IDEAS.map(() => Object.assign(document.createElement("li"), { className: ROW }));
    ideas.current!.replaceChildren(...rows);
    plan.current!.replaceChildren();
    setEditor("resting");
    setScout("creating");
    const from = scoutMark.current!.getBoundingClientRect();
    // Empty rows fly out of the scout, then fill one at a time.
    await spawn(rows, { x: from.left + from.width / 2, y: from.top + from.height / 2 }, { fill: (row, i) => (row.textContent = IDEAS[i]) });
    setScout("done");
    setStep("found");
  }

  async function hand() {
    setScout("resting");
    setEditor("editing");
    // The same element moves into the plan and travels there, so it is seen to be the same thing.
    await handOff(ideas.current!.firstElementChild as HTMLElement, plan.current!);
    setEditor("done");
    setStep("handed");
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <section aria-label="Scout" className="aura-raised flex flex-col gap-2 p-3">
          <p className="flex items-center gap-2 text-[13px] font-medium">
            <span ref={scoutMark} className="inline-flex">
              <AuraAgent size={28} actions={ACTIONS} action={scout} paint={SCOUT_PAINT} />
            </span>
            Scout finds ideas
          </p>
          <ul ref={ideas} className="flex min-h-40 flex-col gap-2" />
        </section>
        <section aria-label="Editor" className="aura-raised flex flex-col gap-2 p-3">
          <p className="flex items-center gap-2 text-[13px] font-medium">
            <AuraAgent size={28} actions={ACTIONS} action={editor} paint={EDITOR_PAINT} />
            Editor plans the week
          </p>
          <ul ref={plan} className="flex min-h-40 flex-col gap-2" />
        </section>
      </div>
      <Button
        variant="secondary"
        className="self-center rounded-full"
        disabled={scout === "creating" || editor === "editing"}
        onClick={() => void (step === "found" ? hand() : find())}
      >
        {step === "found" ? "Hand the first idea to the editor" : step === "handed" ? "Start again" : "Find three ideas"}
      </Button>
    </div>
  );
}
