"use client";

import { creating } from "@oona/aura/actions/creating";
import { spawn } from "@oona/aura/presence/moves";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [creating] as const;
const IDEAS = ["Open on the result, then rewind", "Ask the question in the first frame", "Cut on the gesture, not the word"];

export default function PresenceSpawn() {
  const mark = useRef<HTMLSpanElement>(null);
  const rows = useRef<HTMLLIElement[]>([]);
  const stop = useRef<AbortController | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => () => stop.current?.abort(), []);

  async function play() {
    stop.current?.abort();
    const signal = (stop.current = new AbortController()).signal;
    for (const row of rows.current) {
      row.textContent = "";
      delete row.dataset.auraFilled;
    }
    const box = mark.current!.getBoundingClientRect();
    setStatus("");
    setBusy(true);
    // Empty places fly out of the agent first; then each row fills, one at a time.
    await spawn(rows.current, { x: box.left + box.width / 2, y: box.top + box.height / 2 }, {
      signal,
      fill: (row, i) => (row.textContent = IDEAS[i]),
    });
    setBusy(false);
    if (!signal.aborted) setStatus("Three ideas added");
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex items-center gap-3">
        <span ref={mark}>
          <AuraAgent size={28} actions={ACTIONS} action={busy ? "creating" : "resting"} />
        </span>
        <Button variant="outline" size="sm" onClick={play} disabled={busy}>
          Three ideas for the next post
        </Button>
      </div>
      {/* Rows are in the page at their final size, so nothing shifts. A click stops the filling. */}
      <ul className="flex flex-col gap-2" onPointerDown={() => stop.current?.abort()}>
        {IDEAS.map((idea, i) => (
          <li
            key={idea}
            ref={(el) => void (el && (rows.current[i] = el))}
            className="aura-raised invisible h-11 truncate px-4 text-sm leading-11 data-[aura-filled]:visible data-[aura-ghost]:visible data-[aura-ghost]:aura-pending"
          />
        ))}
      </ul>
      <p aria-live="polite" className="text-[13px] text-muted-foreground">
        {status}
      </p>
    </div>
  );
}
