"use client";

import { handOff } from "@oona/aura/presence/moves";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";

const IDEAS = ["Film the empty room first", "Ask a question in the title", "End on the finished shelf"];

export default function PresenceHandOff() {
  const offered = useRef<HTMLUListElement>(null);
  const plan = useRef<HTMLUListElement>(null);
  const items = useRef<HTMLLIElement[]>([]);
  const [status, setStatus] = useState("");

  async function take(item: HTMLLIElement) {
    // The element itself moves, so what lands in your plan is visibly what was offered.
    await handOff(item, plan.current!);
    setStatus(`Added to your plan: ${item.firstChild?.textContent}`);
    offered.current!.querySelector("button")?.focus();
  }

  function reset() {
    for (const item of items.current) offered.current!.append(item);
    setStatus("");
  }

  return (
    <div className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
      <section className="flex flex-col gap-2">
        <span className="flex items-center gap-2">
          <AuraAgent size={20} />
          <span className="aura-label">Suggested</span>
        </span>
        <ul ref={offered} className="flex flex-col gap-2">
          {IDEAS.map((idea, i) => (
            <li key={idea} ref={(el) => void (el && (items.current[i] = el))} className="aura-raised flex items-center gap-2 py-2 pr-2 pl-3 text-sm">
              <span className="flex-1">{idea}</span>
              <Button size="sm" variant="ghost" onClick={(event) => take(event.currentTarget.parentElement as HTMLLIElement)}>
                Add
              </Button>
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-2">
        <span className="aura-label">Your plan</span>
        {/* In the plan the item is yours: its Add button is no longer needed. */}
        <ul ref={plan} className="flex min-h-24 flex-col gap-2 rounded-aura-panel border border-dashed p-2 [&_button]:hidden" />
        <Button variant="ghost" size="sm" className="self-start" onClick={reset}>
          Start over
        </Button>
      </section>
      <p aria-live="polite" className="sr-only">
        {status}
      </p>
    </div>
  );
}
