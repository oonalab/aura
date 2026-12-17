"use client";

import { listening } from "@oona/aura/actions/listening";
import { ArrowUp } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";
import { AuraPrompt } from "@/lib/aura/prompt";

const ACTIONS = [listening] as const;

// A form, so Enter submits. The mark listens while the person types. The bar has no visible
// label, so the input carries an aria-label.
export default function ChatPrompt() {
  const [text, setText] = useState("");
  const send = (event: FormEvent) => {
    event.preventDefault();
    setText("");
  };

  return (
    <AuraPrompt onSubmit={send} className="w-full max-w-md" mark={<AuraAgent size={28} actions={ACTIONS} action={text ? "listening" : "resting"} />}>
      <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Ask about your posts" placeholder="Ask about your posts" autoComplete="off" />
      <Button type="submit" size="icon" className="rounded-full" aria-label="Send" disabled={!text.trim()}>
        <ArrowUp />
      </Button>
    </AuraPrompt>
  );
}
