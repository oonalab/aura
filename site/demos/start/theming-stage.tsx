"use client";

import { writing } from "@oona/aura/actions/writing";
import { useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { AuraWork } from "@/lib/aura/work";

const ACTIONS = [writing] as const;
const WORK = { state: "working", action: "writing", say: "Writing your weekly report" } as const;

// Three shadcn themes as their variables, in light and dark. On your site these live on
// :root and .dark in globals.css; here each is scoped to one box so you can switch between them.
const THEMES = {
  neutral: { name: "Neutral", vars: "" },
  rose: {
    name: "Stone, rose",
    vars: "[--background:oklch(0.985_0.001_106.423)] [--foreground:oklch(0.216_0.006_56.043)] [--muted:oklch(0.97_0.001_106.424)] [--muted-foreground:oklch(0.553_0.013_58.071)] [--primary:oklch(0.586_0.253_17.585)] [--primary-foreground:oklch(0.969_0.015_12.422)] [--border:oklch(0.923_0.003_48.717)] [--radius:1rem] dark:[--background:oklch(0.147_0.004_49.25)] dark:[--foreground:oklch(0.985_0.001_106.423)] dark:[--muted:oklch(0.268_0.007_34.298)] dark:[--muted-foreground:oklch(0.709_0.01_56.259)] dark:[--primary:oklch(0.645_0.246_16.439)] dark:[--border:oklch(1_0_0_/_10%)]",
  },
  violet: {
    name: "Slate, violet",
    vars: "[--background:oklch(1_0_0)] [--foreground:oklch(0.208_0.042_265.755)] [--muted:oklch(0.968_0.007_247.896)] [--muted-foreground:oklch(0.554_0.046_257.417)] [--primary:oklch(0.541_0.281_293.009)] [--primary-foreground:oklch(0.969_0.016_293.756)] [--border:oklch(0.929_0.013_255.508)] [--radius:0.25rem] dark:[--background:oklch(0.129_0.042_264.695)] dark:[--foreground:oklch(0.984_0.003_247.858)] dark:[--muted:oklch(0.279_0.041_260.031)] dark:[--muted-foreground:oklch(0.704_0.04_256.788)] dark:[--primary:oklch(0.606_0.25_292.717)] dark:[--border:oklch(1_0_0_/_10%)]",
  },
} as const;
type Theme = keyof typeof THEMES;
const NAMES = Object.keys(THEMES) as Theme[];

/** One card and one agent under three themes. Nothing in the card names a colour. */
export default function ThemingStage() {
  const [theme, setTheme] = useState<Theme>("rose");
  const seg = { "--aura-seg-n": NAMES.length, "--aura-seg-i": NAMES.indexOf(theme) } as CSSProperties;

  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-5">
      <div role="group" aria-label="Theme" className="aura-seg inline-flex h-9 rounded-lg bg-foreground/[0.06] p-[3px]" style={seg}>
        {NAMES.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={theme === id}
            onClick={() => setTheme(id)}
            className="rounded-md px-3 text-[13px] font-medium whitespace-nowrap text-foreground/60 transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none aria-pressed:text-foreground"
          >
            {THEMES[id].name}
          </button>
        ))}
      </div>

      <div className={`${THEMES[theme].vars} w-full rounded-aura-tile bg-background p-4 text-foreground shadow-sm sm:p-6`}>
        <article className="aura-panel flex flex-col gap-4 p-5">
          <header className="min-w-0">
            <p className="font-semibold">Weekly report</p>
            <p className="text-sm text-muted-foreground">Ink is your foreground.</p>
          </header>
          {/* The agent reads its colours when it is created and when <html> changes. A box-scoped
              theme does neither, so the key remounts it. */}
          <AuraWork key={theme} actions={ACTIONS} zoom="line" work={WORK} />
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <span className="text-sm text-muted-foreground">The button that commits takes your accent.</span>
            <Button size="sm">Open draft</Button>
          </div>
        </article>
      </div>
    </div>
  );
}
