"use client";

import { grow, pointIn } from "@oona/aura/presence";
import { Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

// The panel grows out of the button that opened it, instead of appearing beside it.
export default function MotionGrow() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !panel.current || !button.current) return;
    const from = button.current.getBoundingClientRect();
    void grow(panel.current, pointIn(panel.current, { x: from.left + from.width / 2, y: from.top + from.height / 2 }));
  }, [open]);

  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-3">
      <Button ref={button} size="sm" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Sparkles /> {open ? "Close ideas" : "Three ideas"}
      </Button>
      {open && (
        <div ref={panel} className="aura-panel flex w-full flex-col gap-1.5 p-1.5">
          {["Film the before", "Name the viewer", "Leave one thing out"].map((idea) => (
            <p key={idea} className="aura-raised px-4 py-2.5 text-sm">
              {idea}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
