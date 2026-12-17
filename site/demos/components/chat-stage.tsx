"use client";

import { done } from "@oona/aura/actions/done";
import { listening } from "@oona/aura/actions/listening";
import { thinking } from "@oona/aura/actions/thinking";
import { writing } from "@oona/aura/actions/writing";
import { announce } from "@oona/aura/announce";
import { ArrowUp } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";
import { AuraMessage, AuraThread } from "@/lib/aura/message";
import { AuraPrompt } from "@/lib/aura/prompt";
import { AuraStat } from "@/lib/aura/stat";
import { AuraWork } from "@/lib/aura/work";

const ACTIONS = [listening, thinking, writing, done] as const;
const MARK = 24;
const REPLIES = [
  "Thursday at 18:00. That is when your audience was most active over the last four weeks.",
  "Open on the finished room, then cut back to the empty one. Your before-and-after hooks hold twice as long.",
];
const NEXT = { thinking: "writing", writing: "done", done: "resting" } as const;

type Phase = keyof typeof NEXT | "resting";

/** A panel beside a post: the three parts, with one live agent on the newest reply. */
export default function ChatStage() {
  const [turns, setTurns] = useState<{ id: number; question: string; answer: string }[]>([]);
  const [phase, setPhase] = useState<Phase>("resting");
  const [draft, setDraft] = useState("");
  const reply = turns.at(-1)?.answer ?? "";

  // Think, write, hold done, rest. A real app drives this from its stream.
  useEffect(() => {
    if (phase === "resting") return;
    const timer = setTimeout(() => {
      if (phase === "writing") announce(reply);
      setPhase(NEXT[phase]);
    }, phase === "done" ? 1800 : phase === "thinking" ? 2400 : 1200);
    return () => clearTimeout(timer);
  }, [phase, reply]);

  function send(event: FormEvent) {
    event.preventDefault();
    if (!draft.trim() || phase !== "resting") return;
    const id = (turns.at(-1)?.id ?? -1) + 1;
    // Keep the last two turns so the panel stays short.
    setTurns((all) => [...all.slice(-1), { id, question: draft.trim(), answer: REPLIES[id % REPLIES.length] }]);
    setDraft("");
    setPhase("thinking");
  }

  // One agent per thread: the newest reply wears the mark. Earlier replies keep an empty slot of its size.
  const mark = (live: boolean) =>
    live ? <AuraAgent size={MARK} actions={ACTIONS} action={phase} /> : <span aria-hidden style={{ width: MARK, flex: "none" }} />;
  const newest = turns.at(-1)?.id;
  return (
    <section className="aura-raised flex w-full max-w-md flex-col gap-4 p-4" aria-label="Studio tour insights">
      <AuraThread role="log" aria-live="polite">
        <AuraMessage from="you">How did the studio tour do?</AuraMessage>
        <AuraMessage from="agent" mark={mark(newest === undefined)}>
          <p className="mb-3">Better than anything you posted this month.</p>
          <AuraStat label="Reach" value={48204} verdict="4.2× your usual" />
        </AuraMessage>
        {turns.map((turn) => [
          <AuraMessage key={`q${turn.id}`} from="you" className="aura-enter">
            {turn.question}
          </AuraMessage>,
          // No text yet: the reply slot shows the work, and nothing at all for the first 300 ms.
          turn.id === newest && phase === "thinking" ? (
            <AuraWork key={`a${turn.id}`} actions={ACTIONS} className="self-start" work={{ state: "working", action: "thinking", say: "Checking your schedule" }} />
          ) : (
            <AuraMessage key={`a${turn.id}`} from="agent" mark={mark(turn.id === newest)} className="aura-enter">
              {turn.answer}
            </AuraMessage>
          ),
        ])}
      </AuraThread>
      <AuraPrompt onSubmit={send} mark={<AuraAgent size={28} actions={ACTIONS} action={draft ? "listening" : "resting"} />}>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Ask about this post" placeholder="When should I post the next one?" />
        <Button type="submit" size="icon" className="rounded-full" aria-label="Send" disabled={!draft.trim() || phase !== "resting"}>
          <ArrowUp />
        </Button>
      </AuraPrompt>
    </section>
  );
}
