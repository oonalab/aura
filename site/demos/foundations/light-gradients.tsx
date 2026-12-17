"use client";

const WEEK = [0.4, 0.55, 0.36, 0.92, 0.48, 0.5, 0.62];

// Five gradients, each with one job. Everything else on the card stays grey.
export default function LightGradients() {
  return (
    <div className="grid w-full max-w-2xl gap-3 sm:grid-cols-2">
      <section className="aura-raised flex flex-col gap-3 p-4">
        <span className="aura-label">aura-grad-live · what the agent points at</span>
        <div className="flex items-end gap-1.5" style={{ height: 88 }}>
          {WEEK.map((v, i) => (
            <i key={i} className={`flex-1 rounded-t-sm ${i === 3 ? "aura-grad-live" : "bg-muted"}`} style={{ height: `${v * 100}%` }} />
          ))}
        </div>
      </section>
      <section className="aura-raised flex flex-col gap-3 p-4">
        <span className="aura-label">aura-grad-spectrum · the agent at work</span>
        <span className="text-sm text-muted-foreground">The beam's colours. A swatch, never a fill level.</span>
        <i className="aura-grad-spectrum block h-2 w-full rounded-full" />
      </section>
      <section className="aura-raised flex flex-col gap-2.5 p-4">
        <span className="aura-label">aura-grad-up · aura-grad-down</span>
        {[["Hooks", 0.7], ["Captions", -0.45]].map(([name, v]) => (
          <div key={name} className="grid grid-cols-[5rem_minmax(0,1fr)] items-center gap-2 text-sm">
            <span>{name}</span>
            <div className="relative h-3 border-l border-border" style={{ marginLeft: "50%" }}>
              <i
                className={`absolute inset-y-0 rounded-sm ${Number(v) > 0 ? "aura-grad-up left-0" : "aura-grad-down right-full"}`}
                style={{ width: `${Math.abs(Number(v)) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </section>
      <section className="aura-raised flex flex-col gap-3 p-4">
        <span className="aura-label">aura-grad-predicted · estimate</span>
        <div className="flex items-end gap-1.5" style={{ height: 56 }}>
          {[0.5, 0.6, 0.55].map((v, i) => (
            <i key={i} className="flex-1 rounded-t-sm bg-muted" style={{ height: `${v * 100}%` }} />
          ))}
          {/* Predicted is also dashed and labelled: violet alone reads as blue to some viewers. */}
          <i className="aura-grad-predicted flex-1 rounded-t-sm opacity-60 outline-[1.5px] -outline-offset-[1.5px] outline-dashed outline-(--aura-violet-mark)" style={{ height: "80%" }} />
        </div>
        <span className="text-xs text-muted-foreground">Next week, estimated</span>
      </section>
    </div>
  );
}
