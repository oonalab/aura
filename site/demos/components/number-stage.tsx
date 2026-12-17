"use client";

import { useEffect, useState } from "react";
import { AuraNumber } from "@/lib/aura/number";

/** A live view count: new views arrive every couple of seconds and the digits roll. */
export default function NumberStage() {
  const [views, setViews] = useState(48204);
  useEffect(() => {
    const timer = setInterval(() => setViews((v) => v + 3 + Math.floor(Math.random() * 40)), 2200);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="aura-raised flex w-full max-w-sm flex-col gap-4 p-6" aria-label="Studio tour">
      <div className="flex items-center justify-between gap-3">
        <span className="aura-label">Views since posting</span>
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" aria-hidden="true" />
          Live
        </span>
      </div>
      <AuraNumber value={views} className="text-5xl" />
      <dl className="grid grid-cols-3 gap-3 border-t pt-4 text-xs text-muted-foreground">
        <div className="flex flex-col gap-1">
          <dt>Watched</dt>
          <dd><AuraNumber value={0.71} format={{ style: "percent" }} className="text-base text-foreground" /></dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt>Saves</dt>
          <dd><AuraNumber value={1204} className="text-base text-foreground" /></dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt>Vs usual</dt>
          <dd><AuraNumber value="4.2×" className="text-base text-foreground" /></dd>
        </div>
      </dl>
    </section>
  );
}
