"use client";

import { done } from "@oona/aura/actions/done";
import { thinking } from "@oona/aura/actions/thinking";
import { writing } from "@oona/aura/actions/writing";
import { announce, label } from "@oona/aura/announce";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";

// Step 1: the actions this agent can take, as a module constant.
const ACTIONS = [thinking, writing, done] as const;
const ANSWER = "Post the studio tour on Thursday at 6 pm. That is when your audience was most active this month.";

/** Stands in for your model: a pause, then the answer in small chunks. */
async function* fakeStream() {
  await new Promise((resolve) => setTimeout(resolve, 1200));
  for (let i = 0; i < ANSWER.length; i += 4) {
    await new Promise((resolve) => setTimeout(resolve, 30));
    yield ANSWER.slice(i, i + 4);
  }
}

export default function FirstAgent() {
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [finished, setFinished] = useState(false);
  const [text, setText] = useState("");

  // Step 3: the action comes from state your app already has.
  const action = streaming ? "writing" : loading ? "thinking" : finished ? "done" : "resting";

  // Done is a moment, not a state: hold it, then rest.
  useEffect(() => {
    if (!finished) return;
    const timer = setTimeout(() => setFinished(false), 1800);
    return () => clearTimeout(timer);
  }, [finished]);

  async function ask() {
    setText("");
    setLoading(true);
    for await (const chunk of fakeStream()) {
      setStreaming(true);
      setText((t) => t + chunk);
    }
    setLoading(false);
    setStreaming(false);
    setFinished(true);
    // Step 4: say the answer once, when it is complete.
    announce(ANSWER);
  }

  return (
    <div className="flex w-full max-w-md flex-col items-start gap-4">
      {/* Step 2: the agent beside the words that say what it is doing. */}
      <p className="flex items-center gap-2.5 text-sm text-muted-foreground" role="status">
        <AuraAgent size={20} actions={ACTIONS} action={action} />
        {action === "resting" ? "Ready" : label(action, "Orbi")}
      </p>
      <p className="min-h-[3lh] text-[15px] leading-relaxed">{text}</p>
      <Button onClick={ask} disabled={loading}>
        When should I post?
      </Button>
    </div>
  );
}
