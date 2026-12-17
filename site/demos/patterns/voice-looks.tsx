"use client";

import { speaking } from "@oona/aura/actions/ring";
import type { Body } from "@oona/aura/agent";
import { dottedLines } from "@oona/aura/bodies/dotted-lines";
import { lines } from "@oona/aura/bodies/lines";
import { glow } from "@oona/aura/paints/glow";
import { useState } from "react";
import { AuraAgent } from "@/lib/aura/agent";
import { demoVoice, useLevel } from "./voice-level";

// Module constants. One glow paint can serve every agent: each finds its own bloom layer.
const ACTIONS = [speaking] as const;
const GLOW = glow();
const BODIES: [string, Body | undefined][] = [
  ["Sphere", undefined],
  ["Lines", lines],
  ["Dotted lines", dottedLines],
];

// Six looks, one voice: three bodies, in mono and in light. Only the sphere is not a ring.
export default function VoiceLooks() {
  const [voice] = useState(() => demoVoice(2));
  const level = useLevel(voice);
  const row = (lit: boolean) =>
    BODIES.map(([name, body]) => (
      <figure key={name} className="flex flex-col items-center gap-3">
        <AuraAgent size={112} body={body} lines={4} actions={ACTIONS} action="speaking" level={level} paint={lit ? GLOW : "mono"} bloom={lit} />
        <figcaption className="aura-label">{lit ? `${name} · lights` : `${name} · mono`}</figcaption>
      </figure>
    ));
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-3">{row(false)}</div>
      {/* Light reads on a dark surface: aura-media keeps this panel dark in both themes. */}
      <div className="aura-media grid grid-cols-1 gap-6 rounded-[28px] bg-background p-6 sm:grid-cols-3">{row(true)}</div>
    </div>
  );
}
