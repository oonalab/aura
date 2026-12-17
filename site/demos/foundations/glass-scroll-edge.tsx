"use client";

const ROWS = ["Hook lands in two seconds", "A question as the title", "Cut on the gesture", "One idea per reel", "Captions carry the joke", "Open on the result", "Name the viewer", "End on the ask", "Show the before", "Borrow a format", "Say the number", "Leave one thing out"];
const FIELDS = ["dawn", undefined, "dusk"];

export default function GlassScrollEdge() {
  return (
    <div className="relative h-96 w-full max-w-sm overflow-hidden rounded-aura-tile bg-background">
      {/* The class goes on the element that scrolls. The bars are its siblings, not its children. */}
      <div className="aura-scroll-edge h-full overflow-y-auto px-3 pt-16 pb-20" tabIndex={0} aria-label="Ideas">
        <ul className="flex flex-col gap-2">
          {ROWS.map((row, i) => (
            <li key={row} className="flex items-center gap-3 rounded-lg p-1.5">
              <span className="aura-field aura-media size-10 shrink-0 rounded-md" data-field={FIELDS[i % 3]} data-still />
              <span className="text-sm">{row}</span>
            </li>
          ))}
        </ul>
      </div>
      <header className="aura-glass-thin absolute inset-x-3 top-3 flex h-11 items-center rounded-full px-4 text-sm font-semibold shadow-lg">Ideas</header>
      <footer className="aura-glass absolute inset-x-3 bottom-3 flex h-11 items-center rounded-full px-4 text-sm text-muted-foreground shadow-lg">Ask about these</footer>
    </div>
  );
}
