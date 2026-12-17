"use client";

import { Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

// On an icon or a button the fill replaces its background, so its shape stays and nothing pretends.
export default function WorkPendingControls() {
  const [pending, setPending] = useState(true);
  useEffect(() => {
    const timer = setInterval(() => setPending((p) => !p), 2500);
    return () => clearInterval(timer);
  }, []);

  const fill = pending ? "aura-pending" : "aura-enter";
  return (
    <div aria-busy={pending} className="flex items-center gap-4">
      <span key={`i${pending}`} className={`${fill} grid size-10 place-items-center rounded-full bg-background`}>
        <Sparkles className="size-4" aria-hidden />
      </span>
      <Button key={`b${pending}`} className={`${fill} rounded-full`} aria-disabled={pending}>
        Publish
      </Button>
    </div>
  );
}
