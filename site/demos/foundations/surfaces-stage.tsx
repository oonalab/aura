"use client";

import { Folder, Home, Search } from "lucide-react";
import { useState } from "react";
import { Switch } from "@/components/ui/switch";

const NAV = [
  { Icon: Home, label: "Home" },
  { Icon: Folder, label: "Projects" },
  { Icon: Search, label: "Search" },
];
const POSTS = [
  ["Founder story", "Reel", "12,480"],
  ["Night shoot", "Reel", "8,912"],
  ["Behind the cut", "Carousel", "6,207"],
];

// A tag naming each step of the ladder, shown when "Show steps" is on.
function Step({ on, name }: { on: boolean; name: string }) {
  return on ? <span className="aura-label self-start rounded-full bg-foreground px-2 py-0.5 text-[10px] text-background">{name}</span> : null;
}

export default function SurfacesStage() {
  const [steps, setSteps] = useState(true);
  return (
    <div className="flex w-full max-w-3xl flex-col gap-4">
      {/* Ground: the shell. Page: the content. Panel: a dent. Raised: rows in it. Material: over media. */}
      <div className="aura-ground grid overflow-hidden rounded-aura-tile sm:grid-cols-[9.5rem_minmax(0,1fr)]">
        <nav aria-label="Demo" className="hidden flex-col gap-1 p-3 text-sm sm:flex">
          <Step on={steps} name="ground" />
          {NAV.map(({ Icon, label }, i) => (
            <span key={label} className={`flex items-center gap-2 rounded-md px-2 py-1.5 ${i === 1 ? "bg-background" : "text-muted-foreground"}`}>
              <Icon className="size-4" aria-hidden /> {label}
            </span>
          ))}
        </nav>
        <main className="m-1.5 flex min-w-0 flex-col gap-4 rounded-aura-panel bg-background p-4 sm:ml-0">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-base font-semibold">Projects</h4>
            <Step on={steps} name="page" />
          </div>
          <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_11rem]">
            <section className="aura-panel flex min-w-0 flex-col gap-1.5 p-1.5">
              <div className="flex items-center justify-between px-2.5 pt-1.5 pb-1">
                <span className="aura-label">Recent posts</span>
                <Step on={steps} name="panel" />
              </div>
              {POSTS.map(([title, kind, reach], i) => (
                <article key={title} className="aura-raised flex items-center gap-3 px-3.5 py-2.5">
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{title}</span>
                  {i === 0 && <Step on={steps} name="raised" />}
                  <span className="hidden rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground min-[420px]:inline">{kind}</span>
                  <span className="aura-num text-sm text-muted-foreground">{reach}</span>
                </article>
              ))}
            </section>
            <figure className="aura-field aura-media relative grid min-h-40 items-end overflow-hidden rounded-aura-panel p-2" data-field="dawn" data-still>
              <figcaption className="aura-material-thick flex flex-col gap-1 rounded-lg p-2.5">
                <Step on={steps} name="material" />
                <span className="text-sm font-medium">Cut 2 of 3</span>
                <span className="aura-num text-xs text-muted-foreground">0:42</span>
              </figcaption>
            </figure>
          </div>
        </main>
      </div>
      <label className="flex items-center gap-3 self-center text-sm">
        <Switch className="aura-switch" checked={steps} onCheckedChange={setSteps} />
        Show steps
      </label>
    </div>
  );
}
