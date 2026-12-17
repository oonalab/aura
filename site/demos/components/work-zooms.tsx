"use client";

import { searching } from "@oona/aura/actions/searching";
import { AuraWork, type AuraWorkInfo, type AuraWorkZoom } from "@/lib/aura/work";

const ACTIONS = [searching] as const;
const ZOOMS: readonly AuraWorkZoom[] = ["pulse", "line", "thought", "trace"];
const STARTED = Date.now() - 9_000;
const WORK: AuraWorkInfo = {
  state: "working",
  action: "searching",
  say: "Finding a cover frame",
  startedAt: STARTED,
  thoughts: [
    "The brief wants three hooks, each under ten seconds.",
    "Tone is direct. No jargon.",
    "Frame 212 has a clear face and room for a title.",
    "Frame 340 is sharper but the face is turned away.",
  ],
};

// One job, four distances, shown side by side only to compare them: in an app one job has one
// mark. A fixed `zoom` holds; clicking still steps one closer.
export default function WorkZooms() {
  return (
    <div className="grid w-full max-w-2xl items-start gap-6 sm:grid-cols-2">
      {ZOOMS.map((zoom) => (
        <div key={zoom} className="flex min-w-0 flex-col items-start gap-2">
          <span className="aura-label">{zoom}</span>
          <AuraWork work={WORK} zoom={zoom} actions={ACTIONS} />
        </div>
      ))}
    </div>
  );
}
