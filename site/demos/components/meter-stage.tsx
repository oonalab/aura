"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraMeter } from "@/lib/aura/meter";

const TOTAL_MB = 240;

/** An export: the app knows how many bytes are written, so the bar is a real fraction, in ink. */
export default function MeterStage() {
  const [run, setRun] = useState(0);
  const [written, setWritten] = useState(0);
  const finished = written >= TOTAL_MB;

  useEffect(() => {
    setWritten(0);
    const timer = setInterval(() => setWritten((mb) => Math.min(TOTAL_MB, mb + 18)), 400);
    return () => clearInterval(timer);
  }, [run]);

  return (
    <section className="aura-raised flex w-full max-w-md flex-col gap-5 p-5" aria-label="Export">
      <div className="flex items-baseline justify-between gap-3">
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium">Studio tour, final cut.mp4</span>
          <span className="text-xs text-muted-foreground" role="status">
            {finished ? "Exported" : "Exporting"}
          </span>
        </div>
        <span className="aura-num text-sm">
          {written} of {TOTAL_MB} MB
        </span>
      </div>
      <AuraMeter value={written / TOTAL_MB} label="Exporting Studio tour" />
      <div className="flex flex-col gap-2 border-t pt-4">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Storage</span>
          <span className="aura-num font-normal">31.4 of 50 GB</span>
        </div>
        <AuraMeter value={0.628} label="Storage used" />
      </div>
      <Button variant="ghost" size="sm" className="self-end" onClick={() => setRun((r) => r + 1)} disabled={!finished}>
        Export again
      </Button>
    </section>
  );
}
