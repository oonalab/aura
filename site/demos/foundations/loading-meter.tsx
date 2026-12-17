"use client";

import { useEffect, useState } from "react";
import { AuraMeter } from "@/lib/aura/meter";

const TOTAL_MB = 240;

// An upload knows its fraction, so it gets a meter. Agent work does not, so it never does.
export default function LoadingMeter() {
  const [sent, setSent] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setSent((s) => (s >= TOTAL_MB + 40 ? 0 : s + 12)), 300);
    return () => clearInterval(timer);
  }, []);

  const value = Math.min(1, sent / TOTAL_MB);
  return (
    <div className="aura-raised flex w-full max-w-sm flex-col gap-3 p-5">
      <div className="flex justify-between text-sm">
        <span role="status">{value < 1 ? "Uploading footage" : "Footage uploaded"}</span>
        <span className="aura-num font-normal text-muted-foreground">
          {Math.round(value * TOTAL_MB)} / {TOTAL_MB} MB
        </span>
      </div>
      <AuraMeter value={value} label="Uploading footage" />
    </div>
  );
}
