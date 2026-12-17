"use client";

import { useState, type CSSProperties } from "react";
import { Switch } from "@/components/ui/switch";

const RANGES = ["Week", "Month", "Year"] as const;
const REACH = { Week: "48,204", Month: "193,880", Year: "2.1M" };

/** A settings card: a segmented range, two switches, and a placeholder that waits for content. */
export default function ControlsStage() {
  const [range, setRange] = useState<(typeof RANGES)[number]>("Week");
  const [autopost, setAutopost] = useState(true);
  const [digest, setDigest] = useState(false);

  return (
    <section className="aura-raised flex w-full max-w-sm flex-col gap-5 p-5" aria-label="Reports">
      <div className="flex flex-col gap-3">
        <span className="aura-label">Report range</span>
        <div
          role="group"
          aria-label="Report range"
          className="aura-seg grid h-9 grid-cols-3 rounded-lg bg-muted p-[3px]"
          style={{ "--aura-seg-n": RANGES.length, "--aura-seg-i": RANGES.indexOf(range) } as CSSProperties}
        >
          {RANGES.map((name) => (
            <button key={name} type="button" aria-pressed={range === name} onClick={() => setRange(name)} className="rounded-md text-sm font-medium text-muted-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-pressed:text-foreground">
              {name}
            </button>
          ))}
        </div>
        <p className="text-sm" aria-live="polite">
          Reach this {range.toLowerCase()}: <span className="aura-num">{REACH[range]}</span>
        </p>
      </div>
      <div className="flex flex-col gap-4 border-t pt-5">
        <label className="flex items-center justify-between gap-4 text-sm">
          Post approved drafts for me
          <Switch className="aura-switch" checked={autopost} onCheckedChange={setAutopost} />
        </label>
        <label className="flex items-center justify-between gap-4 text-sm">
          Email me a weekly digest
          <Switch className="aura-switch" checked={digest} onCheckedChange={setDigest} />
        </label>
      </div>
    </section>
  );
}
