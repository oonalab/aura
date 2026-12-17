"use client";

import { done } from "@oona/aura/actions/done";
import { writing } from "@oona/aura/actions/writing";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";
import { AuraMessage, AuraThread } from "@/lib/aura/message";

const ACTIONS = [writing, done] as const;
const MARK = 24;
const REPLIES = [
  "Your hooks that show the change in the first frame keep twice as many people.",
  "Thursday at 18:00 is when your audience is most active.",
  "The studio tour is your best post this month.",
  "Three captions are ready for you to pick from.",
];

// One agent per thread: only the newest reply is live. Earlier replies keep an empty slot the
// size of the mark, so their text stays aligned. Moving the agent costs nothing.
export default function ChatOneAgent() {
  const [count, setCount] = useState(2);
  const [action, setAction] = useState("done");

  useEffect(() => {
    setAction("writing");
    const toDone = setTimeout(() => setAction("done"), 1200);
    const toRest = setTimeout(() => setAction("resting"), 3000);
    return () => {
      clearTimeout(toDone);
      clearTimeout(toRest);
    };
  }, [count]);

  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <AuraThread>
        {REPLIES.slice(0, count).map((reply, i) => (
          <AuraMessage
            key={reply}
            from="agent"
            className={i > 1 ? "aura-enter" : undefined}
            mark={i === count - 1 ? <AuraAgent size={MARK} actions={ACTIONS} action={action} /> : <span aria-hidden style={{ width: MARK, flex: "none" }} />}
          >
            {reply}
          </AuraMessage>
        ))}
      </AuraThread>
      <Button variant="ghost" size="sm" className="self-center" onClick={() => setCount(count === REPLIES.length ? 2 : count + 1)}>
        {count === REPLIES.length ? "Start over" : "Next reply"}
      </Button>
    </div>
  );
}
