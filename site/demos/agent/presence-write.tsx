"use client";

import { done } from "@oona/aura/actions/done";
import { writing } from "@oona/aura/actions/writing";
import { createTraveller, type Point, type Traveller } from "@oona/aura/presence";
import { caretPoint, write } from "@oona/aura/presence/moves";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [writing, done] as const;
const REPLY = "Your hook lands in two seconds. Keep it, and cut the intro before it.";

export default function PresenceWrite() {
  const scene = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLParagraphElement>(null);
  const agent = useRef<HTMLDivElement>(null);
  const traveller = useRef<Traveller | null>(null);
  const stop = useRef<AbortController | null>(null);
  const [action, setAction] = useState("resting");

  // The caret is a viewport point; the traveller works in the scene's box.
  const sitAt = (caret: Point) => {
    const box = scene.current!.getBoundingClientRect();
    traveller.current!.jump(caret.x - box.left + 10, caret.y - box.top);
  };

  useEffect(() => {
    traveller.current = createTraveller(agent.current!);
    sitAt(caretPoint(text.current!));
    return () => stop.current?.abort();
  }, []);

  async function play() {
    stop.current?.abort();
    const signal = (stop.current = new AbortController()).signal;
    text.current!.textContent = "";
    setAction("writing");
    await write(text.current!, REPLY, { signal, onStep: sitAt });
    setAction("done");
  }

  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-4">
      <div ref={scene} className="aura-raised relative w-full p-4 pr-8">
        <span className="aura-label">Reply</span>
        {/* The person always wins: a click in the text stops the agent mid-word. */}
        <p ref={text} onPointerDown={() => stop.current?.abort()} className="mt-2 min-h-[3lh] text-sm leading-relaxed" />
        <div ref={agent} aria-hidden className="pointer-events-none absolute top-0 left-0 flex">
          <AuraAgent size={16} actions={ACTIONS} action={action} />
        </div>
      </div>
      <Button variant="outline" size="sm" onClick={play}>
        {action === "resting" ? "Write" : "Write again"}
      </Button>
    </div>
  );
}
