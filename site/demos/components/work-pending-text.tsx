"use client";

import { useEffect, useState } from "react";

// The fill keeps the element's box and hides its text. Give it the text it will hold, or its size.
export default function WorkPendingText() {
  const [pending, setPending] = useState(true);
  useEffect(() => {
    const timer = setInterval(() => setPending((p) => !p), 2500);
    return () => clearInterval(timer);
  }, []);

  const fill = pending ? "aura-pending" : "aura-enter";
  return (
    <div aria-busy={pending} className="flex w-full max-w-sm flex-col gap-2">
      <h3 key={`h${pending}`} className={`${fill} self-start text-lg font-semibold`}>Three hooks to test</h3>
      <p key={`p${pending}`} className={`${fill} text-sm text-muted-foreground`}>
        Your best four posts open on a number, so the summary leads with one.
      </p>
    </div>
  );
}
