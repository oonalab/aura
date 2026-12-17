"use client";

import { done } from "@oona/aura/actions/done";
import { searching } from "@oona/aura/actions/searching";
import { writing } from "@oona/aura/actions/writing";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";
import { AuraMessage, AuraThread } from "@/lib/aura/message";
import { AuraWork } from "@/lib/aura/work";

const ACTIONS = [searching, writing, done] as const;
const REPLY = "Your three best posts this month all opened on the result, not the setup.";

// Before text arrives, each tool call is AuraWork: the action names the tool, `say` says it in
// words, `thoughts` hold the detail. When text arrives the reply wears the mark instead.
const SCRIPT: [action: string, say: string, thoughts: string[], after: number][] = [
  ["searching", "Searching your posts", ["Posts from the last 30 days"], 2600],
  ["searching", "Comparing the top three", ["Posts from the last 30 days", "Top three by reach", "Reading their first two seconds"], 2600],
  ["writing", "", [], 1500],
  ["done", "", [], 1800],
  ["resting", "", [], 0],
];

export default function ChatToolCalls() {
  const [run, setRun] = useState(0);
  const [step, setStep] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [action, say, thoughts, after] = SCRIPT[step];

  useEffect(() => {
    setStep(0);
    setStartedAt(Date.now());
  }, [run]);
  useEffect(() => {
    if (!after) return;
    const timer = setTimeout(() => setStep((s) => s + 1), after);
    return () => clearTimeout(timer);
  }, [step, after, run]);

  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <AuraThread>
        <AuraMessage from="you">What do my best posts have in common?</AuraMessage>
        {say ? (
          <AuraWork actions={ACTIONS} className="self-start" work={{ state: "working", action, say, thoughts, startedAt }} />
        ) : (
          <AuraMessage from="agent" mark={<AuraAgent size={24} actions={ACTIONS} action={action} />}>
            {REPLY}
          </AuraMessage>
        )}
      </AuraThread>
      <Button variant="ghost" size="sm" className="self-center" onClick={() => setRun((r) => r + 1)}>
        Replay
      </Button>
    </div>
  );
}
