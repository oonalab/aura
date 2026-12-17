"use client";

import { organizing } from "@oona/aura/actions/organizing";
import { meaning } from "@oona/aura/paints";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [organizing] as const;
// The agent is the only colour, and only while it works: violet as it sorts. At rest it is ink.
const PAINT = meaning();

// Each role is one of your theme's variables. Pick one to see where it lands on the card.
const ROLES = [
  ["ground", "--sidebar"],
  ["panel", "--muted"],
  ["raised", "--background"],
  ["ink", "--foreground"],
  ["quiet", "--muted-foreground"],
  ["hairline", "--border"],
  ["answer", "--primary"],
  ["agent", "light"],
] as const;
type Role = (typeof ROLES)[number][0];

const POSTS = [
  ["Founder story", "12,480"],
  ["Night shoot", "8,912"],
  ["Behind the cut", "6,207"],
];

export default function ColourStage() {
  const [role, setRole] = useState<Role | null>(null);
  // The picked role gets a dashed outline in ink: the card itself never changes colour.
  const mark = (r: Role) => (role === r ? "outline-2 outline-offset-2 outline-dashed outline-foreground" : "");

  return (
    <div className="grid w-full max-w-3xl gap-6 md:grid-cols-[minmax(0,1fr)_12rem] md:items-center">
      <article className={`aura-ground flex flex-col gap-3 rounded-aura-tile p-3 sm:p-4 ${mark("ground")}`}>
        <header className="flex items-center justify-between gap-3 px-1">
          <span className={`aura-label ${mark("quiet")}`}>This week</span>
          <span className={`flex items-center gap-2 text-sm ${mark("agent")}`}>
            <AuraAgent size={20} actions={ACTIONS} action="organizing" paint={PAINT} />
            Sorting your week
          </span>
        </header>
        <section className={`aura-panel flex flex-col gap-1.5 p-1.5 ${mark("panel")}`}>
          {POSTS.map(([title, reach], i) => (
            <div key={title} className={`aura-raised flex items-center justify-between gap-3 px-3.5 py-2.5 ${i === 0 ? mark("raised") : ""}`}>
              <span className={`truncate text-sm font-medium ${i === 0 ? mark("ink") : ""}`}>{title}</span>
              <span className="aura-num text-sm text-muted-foreground">{reach}</span>
            </div>
          ))}
        </section>
        <footer className={`flex items-center justify-between gap-3 border-t px-1 pt-3 ${mark("hairline")}`}>
          <span className="text-sm text-muted-foreground">Three posts beat your usual</span>
          <Button size="sm" className={mark("answer")}>
            Post the next one
          </Button>
        </footer>
      </article>

      <div role="group" aria-label="Theme roles" className="grid grid-cols-2 gap-1 md:grid-cols-1">
        {ROLES.map(([r, variable]) => (
          <button
            key={r}
            type="button"
            aria-pressed={role === r}
            onClick={() => setRole(role === r ? null : r)}
            onMouseEnter={() => setRole(r)}
            className="flex items-baseline justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-sm transition-colors hover:bg-background focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none aria-pressed:bg-background"
          >
            <span>{r}</span>
            <code className="font-mono text-[11px] text-muted-foreground">{variable}</code>
          </button>
        ))}
      </div>
    </div>
  );
}
