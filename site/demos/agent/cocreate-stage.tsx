"use client";

import { done } from "@oona/aura/actions/done";
import { writing } from "@oona/aura/actions/writing";
import { suggest } from "@oona/aura/cocreate";
import { meaning } from "@oona/aura/paints";
import { createTraveller, type Traveller } from "@oona/aura/presence";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [writing, done] as const;
const PAINT = meaning();
const START = "Then show how we got there,";
const ENDINGS = [" one shelf at a time, in under twenty seconds.", " and end on the plant: the last thing we added.", " with the before and after side by side."];
const GUTTER = 18;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function CocreateStage() {
  const title = useRef<HTMLParagraphElement>(null);
  const field = useRef<HTMLParagraphElement>(null);
  const agent = useRef<HTMLDivElement>(null);
  const traveller = useRef<Traveller | null>(null);
  const [action, setAction] = useState("resting");
  const [status, setStatus] = useState("Click at the end of the last paragraph. The agent offers the rest of the sentence.");

  // The agent lives in the document's left margin: beside the title at rest, beside the
  // paragraph while it suggests. It never sits on the text.
  const home = () => ({ x: GUTTER, y: title.current!.offsetTop + title.current!.offsetHeight / 2 });
  const beside = () => ({ x: GUTTER, y: field.current!.offsetTop + 17 }); // its first line

  useEffect(() => {
    const t = (traveller.current = createTraveller(agent.current!));
    t.jump(home().x, home().y);
    let turn = 0;
    const settle = async (next: string, words: string) => {
      setAction(next);
      setStatus(words);
      await wait(next === "done" ? 900 : 0);
      setAction("resting");
      await t.to(home().x, home().y);
    };
    const stop = suggest(field.current!, {
      // Stands in for your model. The signal aborts when the person types again.
      complete: () => ENDINGS[turn++ % ENDINGS.length],
      onOffer: (text) => {
        setAction("writing");
        setStatus(`Suggested: “${text.trim()}” Tab keeps it, Esc dismisses it.`);
        void t.to(beside().x, beside().y);
      },
      onKeep: () => void settle("done", "Kept. It is your text now."),
      onDismiss: () => void settle("resting", "Dismissed. The paragraph is exactly as you typed it."),
    });
    return () => {
      stop();
      t.stop();
    };
  }, []);

  // In a product the agent waits for typing. Here it also offers as soon as you click in.
  const offerNow = () => field.current!.dispatchEvent(new Event("input"));

  function reset() {
    field.current!.textContent = START;
    setAction("resting");
    void traveller.current!.to(home().x, home().y);
    setStatus("Reset. Click at the end of the last paragraph.");
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="aura-raised relative flex flex-col gap-4 py-6 pr-5 pl-10 sm:py-8 sm:pr-8 sm:pl-12">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p ref={title} className="text-lg font-semibold tracking-tight">
            Studio tour
          </p>
          <span className="aura-label">Script · draft 3</span>
        </div>
        <p className="leading-relaxed">Open on the finished set: shelves lit, the plant in the corner, the desk clear.</p>
        <p className="leading-relaxed">Cut back to the empty room. Same angle, same light, so the change is the only thing that moves.</p>
        <p
          ref={field}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-label="Last paragraph"
          aria-multiline="true"
          spellCheck={false}
          onFocus={offerNow}
          className="-mx-2 rounded-md px-2 py-1 leading-relaxed outline-none focus:bg-muted/60"
        >
          {START}
        </p>
        <div ref={agent} aria-hidden className="pointer-events-none absolute top-0 left-0 flex">
          <AuraAgent size={20} actions={ACTIONS} action={action} paint={PAINT} />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-1">
        <p className="min-h-[2lh] w-full text-[13px] text-muted-foreground" aria-live="polite">
          {status}
        </p>
        <span className="mr-auto flex items-center gap-1.5 text-xs text-muted-foreground">
          <kbd className="rounded border bg-background px-1.5 py-0.5 font-mono">Tab</kbd> keep
          <kbd className="ml-2 rounded border bg-background px-1.5 py-0.5 font-mono">Esc</kbd> dismiss
        </span>
        <Button variant="ghost" size="sm" onClick={reset}>
          Reset
        </Button>
      </div>
    </div>
  );
}
