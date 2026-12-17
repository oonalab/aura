"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const NOTES = ["Draft 3 is ready", "Two comments need a reply", "Thursday beat your usual"];
const LEAVE_MS = 180;

// Set data-out, wait 180 ms, then remove. Leaving is faster than arriving and does not bounce.
export default function MotionLeave() {
  const [notes, setNotes] = useState(NOTES);
  const [leaving, setLeaving] = useState<string | null>(null);

  const dismiss = (note: string) => {
    setLeaving(note);
    setTimeout(() => {
      setNotes((n) => n.filter((x) => x !== note));
      setLeaving(null);
    }, LEAVE_MS);
  };

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <ul className="aura-panel flex min-h-44 flex-col gap-1.5 p-1.5">
        {notes.map((note) => (
          <li key={note} data-out={leaving === note || undefined} className="aura-enter aura-raised flex items-center justify-between gap-2 py-1.5 pr-1.5 pl-4 text-sm">
            {note}
            <button type="button" aria-label={`Dismiss: ${note}`} onClick={() => dismiss(note)} className="grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-muted">
              <X className="size-4" />
            </button>
          </li>
        ))}
      </ul>
      <Button variant="outline" size="sm" className="self-center" onClick={() => setNotes(NOTES)} disabled={notes.length === NOTES.length}>
        Bring them back
      </Button>
    </div>
  );
}
