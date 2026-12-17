"use client";

// A report cover: a vivid field as the place, glass tiles carrying the words.
const STATS = [
  ["Reach", "1.2M"],
  ["Saves", "48K"],
  ["Best day", "Thu"],
];

export default function FieldBehindGlass() {
  return (
    <article className="aura-field aura-media flex w-full max-w-lg flex-col justify-between gap-10 rounded-aura-tile p-6" data-field="dusk">
      {/* No text sits on the field itself: a vivid field has no ink that holds everywhere. */}
      <div className="aura-glass flex flex-col gap-1 self-start rounded-aura-panel px-4 py-3 shadow-lg">
        <span className="aura-label">November report</span>
        <h4 className="text-xl font-semibold text-balance">Your best month of the year</h4>
      </div>
      <dl className="grid grid-cols-3 gap-2">
        {STATS.map(([name, value]) => (
          <div key={name} className="aura-glass flex flex-col gap-1.5 rounded-aura-panel p-3 shadow-lg">
            <dt className="aura-label text-[10px]">{name}</dt>
            <dd className="aura-num text-xl">{value}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
