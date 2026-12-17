"use client";

import { ArrowDownRight } from "lucide-react";

function Reach({ wrong }: { wrong?: boolean }) {
  return (
    <div className="aura-raised flex flex-col gap-2 p-4">
      <span className="aura-label">Reach this week</span>
      <div className="flex items-baseline gap-3">
        <span className="aura-num text-3xl">48,204</span>
        {/* Do: ink and an arrow. Do not: red, which Aura keeps for the agent saying it stopped. */}
        <span className={`aura-num flex items-center gap-0.5 text-sm ${wrong ? "text-(--aura-coral-ink)" : ""}`}>
          <ArrowDownRight className="size-4" aria-hidden />
          12%
        </span>
      </div>
      <span className="text-sm text-muted-foreground">below your usual</span>
    </div>
  );
}

export default function ColourFallingNumber() {
  return (
    <div className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
      <figure className="flex flex-col gap-2">
        <Reach />
        <figcaption className="text-sm">
          <b>Do.</b> <span className="text-muted-foreground">A falling number is ink with a down arrow.</span>
        </figcaption>
      </figure>
      <figure className="flex flex-col gap-2">
        <Reach wrong />
        <figcaption className="text-sm">
          <b>Do not.</b> <span className="text-muted-foreground">Red for down. Coral means the agent stopped.</span>
        </figcaption>
      </figure>
    </div>
  );
}
