"use client";

// The same label on each tier, over the same content: colour and edges above, sharp text below.
const TIERS = [
  ["aura-glass-thin", "Thin", "icons, short labels"],
  ["aura-glass", "Regular", "cards, a docked prompt"],
  ["aura-glass-thick", "Thick", "text over media"],
  ["aura-glass-clear", "Clear", "big type, blur does the work"],
] as const;

export default function GlassTiers() {
  return (
    <div className="relative w-full max-w-2xl">
      <div aria-hidden className="grid grid-cols-4 gap-2">
        {["dawn", undefined, "dusk", "dawn"].map((field, i) => (
          <div key={i} className="aura-field aura-media h-28 rounded-aura-panel" data-field={field} data-still />
        ))}
        <p className="col-span-4 pt-2 text-3xl leading-tight font-semibold text-balance sm:text-4xl">Open on the result, then say the number.</p>
      </div>
      <ul className="absolute inset-x-3 top-8 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2">
        {TIERS.map(([tier, name, use]) => (
          <li key={tier} className={`${tier} flex flex-col gap-0.5 rounded-aura-glass px-4 py-3 shadow-lg`}>
            <span className="text-sm font-semibold">{name}</span>
            <span className="text-xs text-muted-foreground">{use}</span>
            <code className="mt-1 font-mono text-[11px]">{tier}</code>
          </li>
        ))}
      </ul>
    </div>
  );
}
