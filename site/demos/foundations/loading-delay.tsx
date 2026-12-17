"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const SHOW_AFTER_MS = 300;

// Hold the box at once, but draw the fill only once the wait passes 300 ms, as AuraWork does.
export default function LoadingDelay() {
  const [loading, setLoading] = useState<number | null>(null);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (loading === null) return;
    setSlow(false);
    const show = setTimeout(() => setSlow(true), SHOW_AFTER_MS);
    const finish = setTimeout(() => setLoading(null), loading);
    return () => {
      clearTimeout(show);
      clearTimeout(finish);
    };
  }, [loading]);

  const waiting = loading !== null;
  return (
    <div className="flex w-full max-w-sm flex-col gap-4" aria-live="polite">
      <p key={String(waiting)} aria-busy={waiting} className={`${waiting ? (slow ? "aura-pending" : "invisible") : "aura-enter"} self-start text-sm`}>
        Reach is up 18% on last week.
      </p>
      <div className="flex gap-2">
        <Button size="sm" variant="secondary" onClick={() => setLoading(200)}>Load in 0.2 s</Button>
        <Button size="sm" variant="secondary" onClick={() => setLoading(3000)}>Load in 3 s</Button>
      </div>
    </div>
  );
}
