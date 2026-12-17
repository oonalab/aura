"use client";

import { suggest } from "@oona/aura/cocreate";
import { useEffect, useRef, useState } from "react";

const ENDINGS = ["decide whether anyone stays.", "are the whole pitch.", "should show the result, not the setup."];

export default function CocreateSuggest() {
  const field = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState("Click after the words, type a few more, then pause.");

  useEffect(() => {
    let turn = 0;
    // Returns a clean-up that removes the listeners and any suggestion showing.
    return suggest(field.current!, {
      // Your model goes here. Return "" to offer nothing.
      complete: (text) => (text.trim().length > 12 ? (text.endsWith(" ") ? "" : " ") + ENDINGS[turn++ % ENDINGS.length] : ""),
      onOffer: (text) => setStatus(`Suggested: ${text.trim()}`),
      onKeep: () => setStatus("Kept. It is your text now."),
      onDismiss: () => setStatus("Dismissed. The field is exactly as you typed it."),
    });
  }, []);

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <span className="aura-label">Caption</span>
      <div
        ref={field}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-label="Caption"
        aria-multiline="true"
        spellCheck={false}
        className="aura-raised min-h-20 p-3 text-sm leading-relaxed outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        The first two seconds
      </div>
      {/* Show the keys near the field: a suggestion nobody knows how to keep is noise. */}
      <p className="text-xs text-muted-foreground">
        <kbd className="font-mono">Tab</kbd> keeps · <kbd className="font-mono">Esc</kbd> dismisses
      </p>
      <p className="text-[13px] text-muted-foreground" aria-live="polite">
        {status}
      </p>
    </div>
  );
}
