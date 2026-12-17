"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";

// Each lane runs on the theme's own easing and duration. Class names are whole strings so
// Tailwind finds them; the easing and its duration always travel together.
const SPRINGS = [
  { name: "snap", ms: 349, use: "hover, press", run: "duration-(--aura-duration-snap) ease-aura-snap" },
  { name: "flow", ms: 706, use: "size and position", run: "duration-(--aura-duration-flow) ease-aura-flow" },
  { name: "bounce", ms: 1079, use: "release after a press", run: "duration-(--aura-duration-bounce) ease-aura-bounce" },
  { name: "heavy", ms: 812, use: "large surfaces", run: "duration-(--aura-duration-heavy) ease-aura-heavy" },
];

export default function MotionStage() {
  const [phase, setPhase] = useState<"start" | "go">("start");
  const [run, setRun] = useState(0);

  // Snap back with no transition, then go on the next frame so every lane starts together.
  useEffect(() => {
    setPhase("start");
    let inner = 0;
    const outer = requestAnimationFrame(() => (inner = requestAnimationFrame(() => setPhase("go"))));
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [run]);

  return (
    <button
      type="button"
      onClick={() => setRun((r) => r + 1)}
      aria-label="Replay the four springs"
      className="group flex w-full max-w-2xl flex-col gap-3 rounded-aura-tile text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      {SPRINGS.map((s) => (
        <div key={s.name} className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[7.5rem_minmax(0,1fr)]">
          <span className="flex flex-col">
            <span className="font-mono text-sm font-medium">{s.name}</span>
            <span className="aura-num text-xs text-muted-foreground">{s.ms} ms</span>
            <span className="hidden text-xs text-muted-foreground sm:block">{s.use}</span>
          </span>
          {/* The finish line sits at 78%, so overshoot past it has room to show. */}
          <div className="relative h-12 rounded-full bg-background">
            <i className="absolute inset-y-1 left-[78%] border-l border-dashed border-muted-foreground" aria-hidden />
            <div className="absolute inset-y-0 left-11 w-[calc(78%-2.75rem)]">
              <span
                className={`relative block h-full w-full ${phase === "go" ? `translate-x-full transition-[translate] ${s.run}` : "translate-x-0 transition-none"} motion-reduce:transition-none`}
              >
                <span className="absolute top-1 left-0 grid size-10 -translate-x-full place-items-center rounded-full bg-foreground" />
              </span>
            </div>
          </div>
        </div>
      ))}
      <span className="flex items-center justify-center gap-2 pt-2 text-sm text-muted-foreground group-hover:text-foreground">
        <RotateCcw className="size-3.5" aria-hidden /> Replay. Bounce crosses the line and comes back; heavy never does.
      </span>
    </button>
  );
}
