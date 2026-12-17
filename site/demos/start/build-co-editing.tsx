"use client";

import { listening } from "@oona/aura/actions/listening";
import { writing } from "@oona/aura/actions/writing";
import { announce } from "@oona/aura/announce";
import { suggest } from "@oona/aura/cocreate";
import { useEffect, useRef, useState } from "react";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [listening, writing] as const;

// Your model goes here. It gets what the person typed and returns the rest of the sentence.
const complete = (text: string) => {
  if (!text.trimEnd().endsWith("room")) return "";
  // A space typed in an editable field may arrive as a non-breaking space, so test for any space.
  return `${/\s$/.test(text) ? "" : " "}and walk in through the door.`;
};

// Type, then pause. The agent offers the rest of the sentence: Tab keeps it, Esc dismisses it.
export default function BuildCoEditing() {
  const field = useRef<HTMLDivElement>(null);
  const [action, setAction] = useState("resting");

  useEffect(
    () =>
      suggest(field.current!, {
        complete,
        onOffer: (text) => {
          setAction("writing");
          announce(`Suggestion: ${text}. Tab to keep, Escape to dismiss.`);
        },
        onKeep: () => setAction("resting"),
        onDismiss: () => setAction("listening"),
      }),
    [],
  );

  return (
    <div className="flex w-full max-w-md items-start gap-3">
      <AuraAgent size={24} actions={ACTIONS} action={action} className="mt-2.5" />
      <div
        ref={field}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-label="Script, first line"
        aria-multiline="true"
        onInput={() => setAction("listening")}
        className="aura-raised min-h-24 flex-1 p-3 text-[15px] leading-relaxed outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        Open on the finished room
      </div>
    </div>
  );
}
