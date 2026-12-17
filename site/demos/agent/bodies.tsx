"use client";

import { planning } from "@oona/aura/actions/planning";
import { sphere } from "@oona/aura/agent";
import { dottedLines } from "@oona/aura/bodies/dotted-lines";
import { lines } from "@oona/aura/bodies/lines";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [planning] as const;
const BODIES = [
  ["sphere", sphere],
  ["lines", lines],
  ["dottedLines", dottedLines],
] as const;

// Pick one body for a product and keep it: the body is the agent's face.
export default function Bodies() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-10">
      {BODIES.map(([name, body]) => (
        <figure key={name} className="flex flex-col items-center gap-3">
          <AuraAgent size={96} body={body} actions={ACTIONS} action="planning" />
          <figcaption className="aura-label normal-case">{name}</figcaption>
        </figure>
      ))}
    </div>
  );
}
