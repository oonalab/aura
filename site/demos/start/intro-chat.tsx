"use client";

import { done } from "@oona/aura/actions/done";
import { searching } from "@oona/aura/actions/searching";
import { thinking } from "@oona/aura/actions/thinking";
import { writing } from "@oona/aura/actions/writing";
import { announce } from "@oona/aura/announce";
import { meaning } from "@oona/aura/paints";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";
import { AuraMessage, AuraThread } from "@/lib/aura/message";

const ACTIONS = [thinking, searching, writing, done] as const;
const PAINT = meaning();
const MARK = 24;
const QUESTIONS = [
  {
    ask: "Why did Tuesday's post do so well?",
    tool: "Reading 48 comments",
    answer: "It opened on the finished cut, so the first two seconds showed the result. Viewers stayed 41% longer than on your usual post.",
  },
  {
    ask: "When should the next one go out?",
    tool: "Checking your audience",
    answer: "Thursday at 6 pm. Your audience was most active then for the last four weeks, and nothing else of yours is scheduled near it.",
  },
  {
    ask: "Draft a hook for the studio tour.",
    tool: "Looking at your best hooks",
    answer: "“This room used to be a garage. Here is what 40 hours did to it.” Your hooks that show the change first keep twice as many people.",
  },
] as const;

type Phase = "thinking" | "searching" | "writing" | "done" | "resting";
const STATUS: Record<Phase, string> = { thinking: "Thinking", searching: "", writing: "Writing", done: "Done", resting: "" };
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A thread that answers on its own, one question after another. */
export default function IntroChat() {
  const [turn, setTurn] = useState(0);
  const [phase, setPhase] = useState<Phase>("thinking");
  const [shown, setShown] = useState(0);
  const thread = useRef<HTMLDivElement>(null);
  const q = QUESTIONS[turn % QUESTIONS.length];
  const prev = turn > 0 ? QUESTIONS[(turn - 1) % QUESTIONS.length] : null;

  useEffect(() => {
    let live = true;
    (async () => {
      setShown(0);
      setPhase("thinking");
      await wait(1100);
      if (!live) return;
      setPhase("searching");
      await wait(1500);
      for (let i = 0; live && i <= q.answer.length; i += 3) {
        setPhase("writing");
        setShown(i);
        await wait(24);
      }
      if (!live) return;
      setShown(q.answer.length);
      setPhase("done");
      announce(q.answer);
      await wait(1800);
      if (live) setPhase("resting");
    })();
    return () => {
      live = false;
    };
  }, [q]);

  // After a pause the next question arrives by itself.
  useEffect(() => {
    if (phase !== "resting") return;
    const timer = setTimeout(() => setTurn((t) => t + 1), 4500);
    return () => clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    thread.current?.scrollTo({ top: thread.current.scrollHeight });
  }, [shown, turn]);

  const status = phase === "searching" ? q.tool : STATUS[phase];
  return (
    <div className="absolute inset-0 flex flex-col">
      <div ref={thread} className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6">
        <AuraThread>
          {prev && (
            <>
              <AuraMessage from="you">{prev.ask}</AuraMessage>
              <AuraMessage from="agent" mark={<span aria-hidden style={{ width: MARK, flex: "none" }} />}>
                {prev.answer}
              </AuraMessage>
            </>
          )}
          <AuraMessage key={`q${turn}`} from="you" className="aura-enter">
            {q.ask}
          </AuraMessage>
          <AuraMessage from="agent" mark={<AuraAgent size={MARK} actions={ACTIONS} action={phase} paint={PAINT} />}>
            {shown > 0 ? q.answer.slice(0, shown) : <span className="text-muted-foreground">{status}…</span>}
          </AuraMessage>
        </AuraThread>
      </div>
      <div className="flex flex-none items-center justify-between gap-3 border-t border-border/70 px-4 py-2.5">
        <span className="aura-label truncate text-[11px]" role="status">
          {status || "Ready"}
        </span>
        <Button size="sm" variant="secondary" disabled={phase !== "resting"} onClick={() => setTurn((t) => t + 1)}>
          Ask the next question
        </Button>
      </div>
    </div>
  );
}
