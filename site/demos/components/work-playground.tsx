"use client";

// The work playground: zoom and state, live, with the code that produces them.
import { thinking } from "@oona/aura/actions/thinking";
import { useState } from "react";
import { ChoiceControl, PlaygroundFrame, SegmentedControl } from "@/components/kit/playground-frame";
import { AuraWork, type AuraWorkState, type AuraWorkZoom } from "@/lib/aura/work";

const ACTIONS = [thinking] as const;
const STARTED = Date.now() - 12_000;
const THOUGHTS = [
  "The brief wants three hooks, each under ten seconds.",
  "Tone is direct. No jargon.",
  "Your best four posts all open on a number.",
  "Leading the summary with that.",
];
const SAY: Record<AuraWorkState, string> = {
  working: "Writing the summary",
  waiting: "Pick a cover to go on",
  stopped: "The upload failed",
  done: "Draft ready",
};

type Zoom = AuraWorkZoom | "auto";
const ZOOMS = ["auto", "pulse", "line", "thought", "trace"] as const;
const STATES = ["working", "waiting", "stopped", "done"] as const;

function codeFor(zoom: Zoom, state: AuraWorkState) {
  const zoomProp = zoom === "auto" ? "" : ` zoom="${zoom}"`;
  return `const work = {
  state: "${state}",${state === "working" ? `\n  action: "thinking",` : ""}
  say: "${SAY[state]}",
  thoughts,
  startedAt,
};

<AuraWork work={work}${zoomProp} actions={ACTIONS} />`;
}

export default function WorkPlayground() {
  const [zoom, setZoom] = useState<Zoom>("auto");
  const [state, setState] = useState<AuraWorkState>("working");

  return (
    <PlaygroundFrame
      minHeight={320}
      stage={<AuraWork work={{ state, action: "thinking", say: SAY[state], thoughts: THOUGHTS, startedAt: STARTED }} zoom={zoom} actions={ACTIONS} className="max-w-sm" />}
      controls={
        <>
          <ChoiceControl label="Zoom" options={ZOOMS.map((z) => [z, z] as const)} value={zoom} onChange={setZoom} />
          <SegmentedControl label="State" options={STATES.map((s) => [s, s] as const)} value={state} onChange={setState} />
        </>
      }
      code={codeFor(zoom, state)}
    />
  );
}
