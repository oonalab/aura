"use client";

import { thinking } from "@oona/aura/actions/thinking";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [thinking] as const;

// The agent draws in the text colour of its element. Any text utility colours it.
export default function ThemingInk() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-10">
      <figure className="flex flex-col items-center gap-3 text-foreground">
        <AuraAgent size={56} actions={ACTIONS} action="thinking" />
        <figcaption className="aura-label">text-foreground</figcaption>
      </figure>
      <figure className="flex flex-col items-center gap-3 text-muted-foreground">
        <AuraAgent size={56} actions={ACTIONS} action="thinking" />
        <figcaption className="aura-label">text-muted-foreground</figcaption>
      </figure>
      <figure className="flex flex-col items-center gap-3">
        <AuraAgent size={56} actions={ACTIONS} action="thinking" paint="accent" />
        <figcaption className="aura-label">accent</figcaption>
      </figure>
    </div>
  );
}
