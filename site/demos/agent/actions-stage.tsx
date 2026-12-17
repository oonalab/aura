"use client";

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
import { meaning } from "@oona/aura/paints";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [listening, speaking, recording, thinking, planning, organizing, searching, researching, analyzing, summarizing, writing, editing, creating, working, connecting, waiting, done, stuck];
const PAINT = meaning();

/** The nineteen names in their six groups, each with what the body does. */
const GROUPS: [group: string, actions: [name: string, does: string][]][] = [
  ["Presence", [["resting", "A globe turning slowly and breathing"], ["listening", "The globe opens into a voice wave"], ["speaking", "Rings flow out from the centre"], ["recording", "Lines stand up as a ring of levels"]]],
  ["Thinking", [["thinking", "Lines leave the globe as orbits with bright heads"], ["planning", "Lines lay down as a board; one cell lifts, then the next"], ["organizing", "Loose lines drift, then settle shortest to longest"]]],
  ["Finding", [["searching", "The globe looks around while a scan band sweeps it"], ["researching", "Lines become pages, turning one after another"], ["analyzing", "Lines stand in a row as bars that rise and fall"], ["summarizing", "Many lines fold into one short line, then open again"]]],
  ["Making", [["writing", "Rows of handwriting turn to ink as a pen passes"], ["editing", "Lines become clips; one lifts out and trades places"], ["creating", "Sphere, cube, pyramid, twisted tower"]]],
  ["Doing", [["working", "The globe scrambles itself, then solves itself"], ["connecting", "Arcs reach from point to point, drawing a network"]]],
  ["Status", [["waiting", "One loose ring that breathes: the agent needs you"], ["done", "Back to the globe, still, with one soft pulse"], ["stuck", "The globe stops and tangles, shivering"]]],
];
const DOES = new Map(GROUPS.flatMap(([, actions]) => actions));

export default function ActionsStage() {
  const [action, setAction] = useState("thinking");
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-8">
      <div className="flex flex-col items-center gap-4">
        <AuraAgent size={200} actions={ACTIONS} action={action} paint={PAINT} />
        <p className="flex flex-col items-center gap-1 text-center" aria-live="polite">
          <span className="font-mono text-sm font-medium">{action}</span>
          <span className="text-[13px] text-muted-foreground">{DOES.get(action)}</span>
        </p>
      </div>
      <div className="grid w-full gap-x-6 gap-y-4 sm:grid-cols-2">
        {GROUPS.map(([group, actions]) => (
          <div key={group} role="group" aria-label={group} className="flex flex-col gap-1.5">
            <span className="aura-label">{group}</span>
            <div className="-mx-2.5 flex flex-wrap gap-1">
              {actions.map(([name]) => (
                <Button
                  key={name}
                  size="sm"
                  variant={name === action ? "default" : "ghost"}
                  aria-pressed={name === action}
                  className="h-8 px-2.5 font-mono text-[13px]"
                  onClick={() => setAction(name)}
                >
                  {name}
                </Button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
