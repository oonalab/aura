"use client";

// The everyday pair: a panel (--muted) holding raised items (--background). No border, no shadow.
const TASKS = [
  ["Cut the founder story", "Today"],
  ["Pick a cover for Night shoot", "Today"],
  ["Reply to three comments", "Tomorrow"],
];

export default function SurfacesPanelRaised() {
  return (
    <section className="aura-panel flex w-full max-w-md flex-col gap-1.5 p-1.5">
      <h4 className="aura-label px-2.5 pt-2 pb-1">Up next</h4>
      {TASKS.map(([task, when]) => (
        <article key={task} className="aura-raised flex items-center justify-between gap-3 px-4 py-3">
          <span className="truncate text-sm">{task}</span>
          <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">{when}</span>
        </article>
      ))}
    </section>
  );
}
