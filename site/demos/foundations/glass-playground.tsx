"use client";

// Glass playground: tier, fill, blur and the reduced-transparency fallback, over real content.
import { ChevronLeft, LayoutGrid, Search } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { PlaygroundFrame, SegmentedControl, SliderControl, SwitchControl } from "@/components/kit/playground-frame";

const TIERS = {
  "aura-glass-thin": { name: "Thin", fill: 20, blur: 12 },
  "aura-glass": { name: "Regular", fill: 35, blur: 16 },
  "aura-glass-thick": { name: "Thick", fill: 85, blur: 24 },
  "aura-glass-clear": { name: "Clear", fill: 5, blur: 12 },
} as const;
type Tier = keyof typeof TIERS;

interface State {
  tier: Tier;
  fill: number;
  blur: number;
  reduce: boolean;
}

function codeFor(s: State): string {
  const t = TIERS[s.tier];
  const vars = [s.fill !== t.fill ? `[--aura-glass-fill:${s.fill}%]` : "", s.blur !== t.blur ? `[--aura-glass-blur:${s.blur}px]` : ""].filter(Boolean);
  const tag = `<header className="${[s.tier, ...vars, "h-12 rounded-full shadow-lg"].join(" ")}">\n  …\n</header>`;
  return s.reduce ? `/* With "Reduce transparency" on, the device turns every tier into solid --background. Nothing to write. */\n${tag}` : tag;
}

export default function GlassPlayground() {
  const [s, setState] = useState<State>({ tier: "aura-glass-thin", fill: 20, blur: 12, reduce: false });
  const set = (patch: Partial<State>) => setState((prev) => ({ ...prev, ...patch }));
  // The preview imitates the setting with the variables; in a real app the media query does it.
  const style = { "--aura-glass-fill": s.reduce ? "100%" : `${s.fill}%`, "--aura-glass-blur": s.reduce ? "0px" : `${s.blur}px` } as CSSProperties;

  return (
    <PlaygroundFrame
      minHeight={340}
      stage={
        <div className="relative h-72 w-full max-w-md overflow-hidden rounded-aura-panel bg-background">
          <div aria-hidden className="grid grid-cols-3 gap-2 p-2">
            {["dawn", undefined, "dusk", "dusk", "dawn", undefined].map((field, i) => (
              <div key={i} className="aura-field aura-media aspect-[4/5] rounded-lg" data-field={field} data-still />
            ))}
          </div>
          <header className={`${s.tier} absolute inset-x-3 top-4 flex h-12 items-center gap-1 rounded-full px-1.5 shadow-lg`} style={style}>
            <ChevronLeft className="mx-2 size-4" aria-hidden />
            <span className="flex-1 text-[15px] font-semibold">Library</span>
            <Search className="mx-2 size-4" aria-hidden />
            <LayoutGrid className="mx-2 size-4" aria-hidden />
          </header>
        </div>
      }
      controls={
        <>
          <SegmentedControl<Tier>
            label="Tier"
            options={Object.entries(TIERS).map(([key, t]) => [key as Tier, t.name] as const)}
            value={s.tier}
            onChange={(tier) => set({ tier, fill: TIERS[tier].fill, blur: TIERS[tier].blur })}
          />
          <SliderControl label="Fill" min={0} max={100} step={1} value={s.fill} format={(v) => `${v}%`} onChange={(fill) => set({ fill })} />
          <SliderControl label="Blur" min={0} max={40} step={1} value={s.blur} format={(v) => `${v} px`} onChange={(blur) => set({ blur })} />
          <SwitchControl label="Reduce transparency" checked={s.reduce} onChange={(reduce) => set({ reduce })} />
        </>
      }
      code={codeFor(s)}
    />
  );
}
