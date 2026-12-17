"use client";

import { useEffect, useState } from "react";

const PARTS = ["Hook", "Caption", "Hashtags"] as const;
const PART_MS = 1800;

// `data-live` runs a wave over the one part being made now. The rest wait, faint and still.
export default function WorkPendingLive() {
  const [at, setAt] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setAt((a) => (a + 1) % (PARTS.length + 2)), PART_MS);
    return () => clearInterval(timer);
  }, []);

  return (
    <dl className="grid w-full max-w-sm grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3 text-sm">
      {PARTS.map((part, i) => (
        <div key={part} className="contents">
          <dt className="aura-label">{part}</dt>
          <dd key={String(i < at)} aria-busy={i >= at} data-live={i === at || undefined} className={i < at ? "aura-enter" : "aura-pending h-5 rounded"}>
            {i < at ? `${part} is ready` : ""}
          </dd>
        </div>
      ))}
    </dl>
  );
}
