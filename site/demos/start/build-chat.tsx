"use client";

import { done } from "@oona/aura/actions/done";
import { thinking } from "@oona/aura/actions/thinking";
import { writing } from "@oona/aura/actions/writing";
import { useEffect, useState } from "react";
import { AuraAgent } from "@/lib/aura/agent";
import { AuraMessage, AuraThread } from "@/lib/aura/message";

const ACTIONS = [thinking, writing, done] as const;
const REPLY = "Thursday at 6 pm. That is when your audience was most active this month.";

// One mark for the whole reply: it thinks, writes, says it is done, then rests.
export default function BuildChat() {
  const [shown, setShown] = useState(0);
  const [action, setAction] = useState("thinking");

  useEffect(() => {
    if (action === "thinking") {
      const timer = setTimeout(() => setAction("writing"), 1200);
      return () => clearTimeout(timer);
    }
    if (action === "writing") {
      if (shown >= REPLY.length) return setAction("done");
      const timer = setTimeout(() => setShown((n) => n + 3), 30);
      return () => clearTimeout(timer);
    }
    // Hold done, rest, then ask again.
    const timer = setTimeout(() => {
      if (action === "done") return setAction("resting");
      setShown(0);
      setAction("thinking");
    }, action === "done" ? 1800 : 3000);
    return () => clearTimeout(timer);
  }, [action, shown]);

  return (
    <AuraThread className="w-full max-w-sm">
      <AuraMessage from="you">When should I post the studio tour?</AuraMessage>
      <AuraMessage from="agent" mark={<AuraAgent size={24} actions={ACTIONS} action={action} />}>
        <span className="block min-h-[3lh]">{REPLY.slice(0, shown)}</span>
      </AuraMessage>
    </AuraThread>
  );
}
