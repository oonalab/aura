"use client";

import { useEffect, useState } from "react";

const HOOKS = [
  ["Number hook", "reach"],
  ["Question hook", "saves"],
  ["Before and after", "new"],
] as const;

// One fill per row keeps the list's rhythm without drawing fake rows.
export default function WorkPendingList() {
  const [pending, setPending] = useState(true);
  useEffect(() => {
    const timer = setInterval(() => setPending((p) => !p), 2500);
    return () => clearInterval(timer);
  }, []);

  return (
    <ul aria-busy={pending} className="aura-stack flex w-full max-w-sm flex-col gap-1">
      {HOOKS.map(([name, wins]) => (
        <li key={`${name}${pending}`} className={`${pending ? "aura-pending" : "aura-enter"} flex items-center gap-3 rounded-md py-1.5 text-sm`}>
          <span className="size-5 rounded-full bg-background" aria-hidden />
          {name}
          <span className="ms-auto font-mono text-xs text-muted-foreground">{wins}</span>
        </li>
      ))}
    </ul>
  );
}
