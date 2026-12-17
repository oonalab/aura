"use client";

import { thinking } from "@oona/aura/actions/thinking";
import { still } from "@oona/aura/agent";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [thinking] as const;
// The same inputs always give the same markup, so this string can be built on a server.
const STILL = still(thinking, { size: 72 });

export default function Still() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-12">
      <figure className="flex flex-col items-center gap-3">
        <span aria-hidden className="inline-block size-[72px]" dangerouslySetInnerHTML={{ __html: STILL }} />
        <figcaption className="aura-label">still(): HTML</figcaption>
      </figure>
      <figure className="flex flex-col items-center gap-3">
        <AuraAgent size={72} actions={ACTIONS} action="thinking" />
        <figcaption className="aura-label">AuraAgent: canvas</figcaption>
      </figure>
    </div>
  );
}
