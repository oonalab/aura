"use client";

// The agent's playground: every prop, live, with the code that produces it.
import { analyzing } from "@oona/aura/actions/analyzing";
import { connecting } from "@oona/aura/actions/connecting";
import { creating } from "@oona/aura/actions/creating";
import { done } from "@oona/aura/actions/done";
import { editing } from "@oona/aura/actions/editing";
import { listening } from "@oona/aura/actions/listening";
import { organizing } from "@oona/aura/actions/organizing";
import { planning } from "@oona/aura/actions/planning";
import { recording } from "@oona/aura/actions/recording";
import { researching } from "@oona/aura/actions/researching";
import { searching } from "@oona/aura/actions/searching";
import { speaking } from "@oona/aura/actions/speaking";
import { stuck } from "@oona/aura/actions/stuck";
import { summarizing } from "@oona/aura/actions/summarizing";
import { thinking } from "@oona/aura/actions/thinking";
import { waiting } from "@oona/aura/actions/waiting";
import { working } from "@oona/aura/actions/working";
import { writing } from "@oona/aura/actions/writing";
import { sphere } from "@oona/aura/agent";
import { dottedLines } from "@oona/aura/bodies/dotted-lines";
import { lines as linesBody } from "@oona/aura/bodies/lines";
import { gradient, meaning } from "@oona/aura/paints";
import { glow } from "@oona/aura/paints/glow";
import { useState } from "react";
import { ChoiceControl, PlaygroundFrame, SegmentedControl, SliderControl, SwitchControl } from "@/components/kit/playground-frame";
import { AuraAgent } from "@/lib/aura/agent";

// In the order the Actions page groups them: presence, thinking, finding, making, doing, status.
const ACTIONS = [listening, speaking, recording, thinking, planning, organizing, searching, researching, analyzing, summarizing, writing, editing, creating, working, connecting, waiting, done, stuck];
const ACTION_NAMES = ["resting", ...ACTIONS.map((a) => a.name)];

type BodyName = "sphere" | "lines" | "dottedLines";
type PaintName = "mono" | "accent" | "gradient" | "meaning" | "glow";
type LevelName = "auto" | "0.2" | "0.6" | "1";

const BODIES = { sphere, lines: linesBody, dottedLines };
const BODY_IMPORT: Record<BodyName, string | null> = { sphere: null, lines: "@oona/aura/bodies/lines", dottedLines: "@oona/aura/bodies/dotted-lines" };
const PAINTS = { gradient: gradient(), meaning: meaning(), glow: glow() };
const PAINT_IMPORT: Record<PaintName, string> = { mono: "", accent: "", gradient: "@oona/aura/paints", meaning: "@oona/aura/paints", glow: "@oona/aura/paints/glow" };
const SIZES = ["64", "120", "180"] as const;

/** Most lines a body can have at a size: 6 below 40 px, 9 below 110 px, 12 above. */
const maxLines = (size: number) => (size < 40 ? 6 : size < 110 ? 9 : 12);

interface State {
  body: BodyName;
  action: string;
  lines: number;
  fluid: number;
  paint: PaintName;
  bloom: boolean;
  level: LevelName;
  size: number;
}

/** The snippet a reader would paste to get exactly what is on the stage. */
function codeFor(s: State): string {
  const custom = s.paint !== "mono" && s.paint !== "accent";
  const imports = [
    s.action !== "resting" ? `import { ${s.action} } from "@oona/aura/actions/${s.action}";` : "",
    BODY_IMPORT[s.body] ? `import { ${s.body} } from "${BODY_IMPORT[s.body]}";` : "",
    custom ? `import { ${s.paint} } from "${PAINT_IMPORT[s.paint]}";` : "",
    `import { AuraAgent } from "@/lib/aura/agent";`,
  ].filter(Boolean);
  const constants = [
    s.action !== "resting" ? `const ACTIONS = [${s.action}] as const;` : "",
    custom ? `const PAINT = ${s.paint}();` : "",
  ].filter(Boolean);
  const props = [
    `size={${s.size}}`,
    BODY_IMPORT[s.body] ? `body={${s.body}}` : "",
    s.lines ? `lines={${s.lines}}` : "",
    s.paint === "accent" ? `paint="accent"` : custom ? "paint={PAINT}" : "",
    s.fluid !== 0.4 ? `fluid={${s.fluid}}` : "",
    custom && s.bloom ? "bloom" : "",
    s.level !== "auto" ? `level={${s.level}}` : "",
    s.action !== "resting" ? "actions={ACTIONS}" : "",
    s.action !== "resting" ? `action="${s.action}"` : "",
  ].filter(Boolean);
  const tag = props.length > 3 ? `<AuraAgent\n  ${props.join("\n  ")}\n/>` : `<AuraAgent ${props.join(" ")} />`;
  return [imports.join("\n"), constants.join("\n"), tag].filter(Boolean).join("\n\n");
}

export default function AgentPlayground() {
  const [s, setState] = useState<State>({ body: "sphere", action: "thinking", lines: 0, fluid: 0.4, paint: "mono", bloom: false, level: "auto", size: 180 });
  const set = (patch: Partial<State>) => setState((prev) => ({ ...prev, ...patch }));
  const paint = s.paint === "mono" || s.paint === "accent" ? s.paint : PAINTS[s.paint];
  const agent = (
    <AuraAgent
      size={s.size}
      body={BODIES[s.body]}
      lines={s.lines || undefined}
      paint={paint}
      fluid={s.fluid}
      bloom={s.bloom}
      level={s.level === "auto" ? null : Number(s.level)}
      actions={ACTIONS}
      action={s.action}
      role="img"
      aria-label={`The agent, ${s.action}`}
    />
  );

  return (
    <PlaygroundFrame
      minHeight={380}
      // glow() is made for dark surfaces, so the stage turns to media while it is chosen.
      stage={s.paint === "glow" ? <div className="aura-media rounded-aura-tile bg-background p-6 text-foreground">{agent}</div> : agent}
      controls={
        <>
          <SegmentedControl<BodyName>
            label="Body"
            options={[["sphere", "Sphere"], ["lines", "Lines"], ["dottedLines", "Dotted"]]}
            value={s.body}
            onChange={(body) => set({ body })}
          />
          <ChoiceControl label="Action" options={ACTION_NAMES.map((name) => [name, name] as const)} value={s.action} onChange={(action) => set({ action })} />
          <SliderControl
            label="Lines"
            min={0}
            max={maxLines(s.size)}
            step={1}
            value={s.lines}
            format={(v) => (v ? String(v) : "all")}
            onChange={(lines) => set({ lines })}
          />
          <SliderControl label="Fluid" min={0} max={1} step={0.05} value={s.fluid} format={(v) => v.toFixed(2)} onChange={(fluid) => set({ fluid })} />
          <ChoiceControl<PaintName>
            label="Paint"
            options={[["mono", "Ink"], ["accent", "Accent"], ["gradient", "gradient()"], ["meaning", "meaning()"], ["glow", "glow()"]]}
            value={s.paint}
            onChange={(paint) => set({ paint, bloom: paint === "glow" })}
          />
          {/* bloom draws a halo behind the body; it needs a paint function. */}
          <SwitchControl label="Bloom" checked={s.bloom} onChange={(bloom) => set({ bloom })} />
          <SegmentedControl<LevelName>
            label="Level"
            options={[["auto", "Simulated"], ["0.2", "0.2"], ["0.6", "0.6"], ["1", "1"]]}
            value={s.level}
            onChange={(level) => set({ level })}
          />
          <SegmentedControl<(typeof SIZES)[number]>
            label="Size"
            options={SIZES.map((size) => [size, size] as const)}
            value={String(s.size) as (typeof SIZES)[number]}
            onChange={(size) => set({ size: Number(size), lines: Math.min(s.lines, maxLines(Number(size))) })}
          />
        </>
      }
      code={codeFor(s)}
    />
  );
}
