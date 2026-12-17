"use client";

import { done } from "@oona/aura/actions/done";
import { listening } from "@oona/aura/actions/listening";
import { thinking } from "@oona/aura/actions/thinking";
import { writing } from "@oona/aura/actions/writing";
import { announce } from "@oona/aura/announce";
import { ArrowUp } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";
import { AuraMessage, AuraThread } from "@/lib/aura/message";
import { AuraPrompt } from "@/lib/aura/prompt";
import { AuraWork } from "@/lib/aura/work";

// Module constants: a new array on every render would rebuild the agent.
const ACTIONS = [listening, thinking, writing, done] as const;
const MARK = 24;
const DONE_FOR = 1800;
const ANSWERS = [
  "It opened on the finished cut, so the first two seconds showed the result. Three of your last five posts that did this held attention past the halfway mark.",
  "Post it on Thursday at 6 pm. That is when your audience was most active over the last four weeks, and nothing else of yours is scheduled near it.",
  "Lead with the before and after. Your hooks that show the change in the first frame keep twice as many people as the ones that explain it.",
];

type Phase = "thinking" | "writing" | "done" | "resting";

interface Turn {
  id: number;
  from: "you" | "agent";
  text: string;
}

/** Stands in for your model: resolves after a pause, then streams the answer in chunks. */
async function* fakeStream(answer: string) {
  await new Promise((resolve) => setTimeout(resolve, 2400));
  for (let i = 0; i < answer.length; i += 3) {
    await new Promise((resolve) => setTimeout(resolve, 28));
    yield answer.slice(i, i + 3);
  }
}

export default function ChatReply() {
  const [turns, setTurns] = useState<Turn[]>([
    { id: 0, from: "you", text: "Why did Tuesday's post do so well?" },
    { id: 1, from: "agent", text: ANSWERS[0] },
  ]);
  const [phase, setPhase] = useState<Phase>("resting");
  const [startedAt, setStartedAt] = useState(0);
  const [draft, setDraft] = useState("");
  const thread = useRef<HTMLDivElement>(null);
  const asked = useRef(1);
  const busy = phase === "thinking" || phase === "writing";

  // Done is held for a moment, then the mark settles.
  useEffect(() => {
    if (phase !== "done") return;
    const timer = setTimeout(() => setPhase("resting"), DONE_FOR);
    return () => clearTimeout(timer);
  }, [phase]);

  // Keep the newest line in view while the reply grows.
  useEffect(() => {
    thread.current?.scrollTo({ top: thread.current.scrollHeight });
  }, [turns, phase]);

  async function send(event: FormEvent) {
    event.preventDefault();
    const question = draft.trim();
    if (!question || busy) return;
    const id = turns.length;
    const answer = ANSWERS[asked.current++ % ANSWERS.length];
    setDraft("");
    // The reply's place exists from the start, so the work has somewhere to show.
    setTurns((all) => [...all, { id, from: "you", text: question }, { id: id + 1, from: "agent", text: "" }]);
    setStartedAt(Date.now());
    setPhase("thinking");
    for await (const chunk of fakeStream(answer)) {
      setPhase("writing");
      setTurns((all) => all.map((turn) => (turn.id === id + 1 ? { ...turn, text: turn.text + chunk } : turn)));
    }
    setPhase("done");
    // Said once, when the reply is complete, never token by token.
    announce(answer);
  }

  const newest = turns.findLast((turn) => turn.from === "agent")?.id;
  return (
    <div className="flex h-[440px] w-full max-w-lg flex-col gap-3">
      <div ref={thread} className="min-h-0 flex-1 overflow-y-auto px-1 py-2">
        <AuraThread role="log" aria-busy={busy}>
          {turns.map((turn) =>
            // No text yet: the reply slot shows the work. `auto` shows nothing for 300 ms,
            // then the mark, then what it is doing and the time.
            turn.id === newest && !turn.text ? (
              <AuraWork
                key={turn.id}
                actions={ACTIONS}
                zoom="auto"
                className="self-start"
                work={{ state: "working", action: "thinking", say: "Reading your last 30 posts", startedAt }}
              />
            ) : (
              <AuraMessage
                key={turn.id}
                from={turn.from}
                className={turn.id > 1 ? "aura-enter" : undefined}
                // One agent per thread: the newest reply wears the mark. Earlier ones keep an empty slot, so text stays aligned.
                mark={
                  turn.id === newest ? (
                    <AuraAgent size={MARK} actions={ACTIONS} action={phase} />
                  ) : (
                    <span aria-hidden style={{ width: MARK, flex: "none" }} />
                  )
                }
              >
                {turn.text}
              </AuraMessage>
            ),
          )}
        </AuraThread>
      </div>
      <AuraPrompt onSubmit={send} mark={<AuraAgent size={28} actions={ACTIONS} action={draft ? "listening" : "resting"} />}>
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          aria-label="Ask about your posts"
          placeholder="Ask about your posts"
          autoComplete="off"
        />
        <Button type="submit" size="icon" className="rounded-full" aria-label="Send" disabled={busy || !draft.trim()}>
          <ArrowUp />
        </Button>
      </AuraPrompt>
    </div>
  );
}
