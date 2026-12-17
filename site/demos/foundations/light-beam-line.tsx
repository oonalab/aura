"use client";

import { useEffect, useState } from "react";

// The line kind lights the bottom edge only: the right size for an input the agent is filling.
export default function LightBeamLine() {
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => setBusy((b) => !b), 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <label
        data-beam="line"
        data-strength="standard"
        data-busy={busy || undefined}
        className="aura-beam flex w-full items-center rounded-full bg-background px-5 py-3"
      >
        <span className="sr-only">Ask</span>
        <input className="w-full bg-transparent text-sm outline-none" placeholder="Ask Aura anything" />
      </label>
      <span className="text-sm text-muted-foreground" aria-live="polite">
        {busy ? "Reading your brief" : "Ready"}
      </span>
    </div>
  );
}
