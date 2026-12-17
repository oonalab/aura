"use client";

import { AuraAgent } from "@/lib/aura/agent";
import { AuraMessage, AuraThread } from "@/lib/aura/message";

// Yours is a bubble. The agent's reply has no bubble: it is the page's own text, beside its mark.
export default function ChatThread() {
  return (
    <AuraThread className="w-full max-w-md">
      <AuraMessage from="you">Why did Tuesday&apos;s post do so well?</AuraMessage>
      <AuraMessage from="agent" mark={<AuraAgent size={24} />}>
        It opened on the finished cut, so the first two seconds showed the result. Three of your
        last five posts that did this held attention past the halfway mark.
      </AuraMessage>
    </AuraThread>
  );
}
