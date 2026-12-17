"use client";

import { done } from "@oona/aura/actions/done";
import { thinking } from "@oona/aura/actions/thinking";
import { waiting } from "@oona/aura/actions/waiting";
import { writing } from "@oona/aura/actions/writing";
import { gradient, meaning } from "@oona/aura/paints";
import { glow } from "@oona/aura/paints/glow";
import { useEffect, useState } from "react";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [thinking, writing, waiting, done] as const;
// Paints are module constants too: each one keeps its own colour state.
const GRADIENT = gradient();
const MEANING = meaning();
const GLOW = glow();

export default function Paint() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => (i + 1) % ACTIONS.length), 2200);
    return () => clearInterval(timer);
  }, []);
  const action = ACTIONS[index].name;

  return (
    <div className="flex flex-wrap items-end justify-center gap-10">
      <figure className="flex flex-col items-center gap-3">
        <AuraAgent size={88} actions={ACTIONS} action={action} />
        <figcaption className="aura-label">Ink</figcaption>
      </figure>
      <figure className="flex flex-col items-center gap-3">
        <AuraAgent size={88} actions={ACTIONS} action={action} paint={GRADIENT} />
        <figcaption className="aura-label">gradient()</figcaption>
      </figure>
      <figure className="flex flex-col items-center gap-3">
        <AuraAgent size={88} actions={ACTIONS} action={action} paint={MEANING} />
        <figcaption className="aura-label">meaning() · {action}</figcaption>
      </figure>
      {/* glow() is made for dark and media surfaces; bloom adds the halo behind the body. */}
      <figure className="aura-media flex flex-col items-center gap-3 rounded-aura-tile bg-background p-4 text-foreground">
        <AuraAgent size={88} actions={ACTIONS} action={action} paint={GLOW} bloom />
        <figcaption className="aura-label">glow() · bloom</figcaption>
      </figure>
    </div>
  );
}
