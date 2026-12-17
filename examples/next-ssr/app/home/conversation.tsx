"use client";

import { done } from "@oona/aura/actions/done";
import { listening } from "@oona/aura/actions/listening";
import { thinking } from "@oona/aura/actions/thinking";
import { writing } from "@oona/aura/actions/writing";
import { announce } from "@oona/aura/announce";
import { useRef, useState, type FormEvent } from "react";
import { AuraAgent } from "../../lib/aura/agent";
import { AuraMessage, AuraThread } from "../../lib/aura/message";
import { AuraPrompt } from "../../lib/aura/prompt";
import { AuraWork } from "../../lib/aura/work";

const ACTIONS = [listening, thinking, writing, done];
const MARK = 24;
const ANSWER = "It opened on the finished cut, so the first two seconds showed the result.";

interface Turn {
  id: number;
  from: "you" | "agent";
  text: string;
}

/**
 * The one client island on the page: a thread and a prompt. Before the reply has text, its
 * slot shows `AuraWork`, which shows nothing for the first 300 ms. Once text streams, the
 * newest reply wears the agent's mark: writing, done for a moment, then resting. Earlier
 * replies keep an empty slot. No spinner, no typing dots. The reply is announced once, when
 * it is complete.
 */
export function Conversation() {
  const [turns, setTurns] = useState<Turn[]>([{ id: 0, from: "agent", text: "Ask me about this week." }]);
  const [text, setText] = useState("");
  const [action, setAction] = useState("resting");
  const [startedAt, setStartedAt] = useState(0);
  const next = useRef(1);
  const busy = action === "thinking" || action === "writing";

  function send(event: FormEvent) {
    event.preventDefault();
    const question = text.trim();
    if (!question || busy) return;
    setText("");
    // The reply's place exists from the start, so the mark has somewhere to think.
    const id = next.current + 1;
    setTurns((all) => [...all, { id: id - 1, from: "you", text: question }, { id, from: "agent", text: "" }]);
    next.current += 2;
    setStartedAt(Date.now());
    setAction("thinking");
    window.setTimeout(() => {
      setAction("writing");
      let shown = 0;
      const timer = window.setInterval(() => {
        shown = Math.min(ANSWER.length, shown + 2);
        setTurns((all) => all.map((turn) => (turn.id === id ? { ...turn, text: ANSWER.slice(0, shown) } : turn)));
        if (shown < ANSWER.length) return;
        window.clearInterval(timer);
        setAction("done");
        announce(`Aura answered: ${ANSWER}`);
        window.setTimeout(() => setAction("resting"), 1600);
      }, 40);
    }, 2400);
  }

  const last = turns[turns.length - 1];
  // One agent per thread: the newest reply wears the mark; earlier ones keep an empty slot.
  const markFor = (turn: Turn) =>
    turn === last ? <AuraAgent size={MARK} actions={ACTIONS} action={action} /> : <span aria-hidden="true" style={{ width: MARK, flex: "none" }} />;
  return (
    <section className="aura-panel talk" aria-label="Conversation">
      <AuraThread>
        {turns.map((turn) =>
          turn === last && turn.from === "agent" && !turn.text ? (
            // No text yet: the reply slot shows the work.
            <AuraWork key={turn.id} actions={ACTIONS} work={{ state: "working", action: "thinking", say: "Reading this week", startedAt }} />
          ) : (
            <AuraMessage
              key={turn.id}
              from={turn.from}
              className={turn.id > 0 ? "aura-enter" : undefined}
              mark={turn.from === "agent" ? markFor(turn) : undefined}
            >
              {turn.text}
            </AuraMessage>
          ),
        )}
      </AuraThread>
      <AuraPrompt onSubmit={send} mark={<AuraAgent size={28} actions={ACTIONS} action={text ? "listening" : "resting"} />}>
        <input value={text} onChange={(event) => setText(event.target.value)} aria-label="Ask about this week" placeholder="Ask about this week" autoComplete="off" />
        <button type="submit" className="send" aria-label="Send" disabled={busy}>
          ↑
        </button>
      </AuraPrompt>
    </section>
  );
}
