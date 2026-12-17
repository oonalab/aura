"use client";

import { AuraAgent } from "@/lib/aura/agent";
import { AuraBars } from "@/lib/aura/charts";
import { AuraMessage, AuraThread } from "@/lib/aura/message";

const REACH = [12, 18, 15, 22, 19, 25, 61];

// The reply is page content, so it holds anything a page can: here, a chart whose one lit bar is
// the day the agent's sentence points at.
export default function ChatRichReply() {
  return (
    <AuraThread className="w-full max-w-md">
      <AuraMessage from="you">Show me this week.</AuraMessage>
      <AuraMessage from="agent" mark={<AuraAgent size={24} />}>
        <p className="mb-3">Reach was steady until today, when the studio tour went out.</p>
        <AuraBars values={REACH} lit={6} className="[--aura-chart:72px]" label="Reach for the last seven days; today was about three times the usual." />
      </AuraMessage>
    </AuraThread>
  );
}
