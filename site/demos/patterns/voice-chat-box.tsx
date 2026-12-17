"use client";

import { listening } from "@oona/aura/actions/ring";
import { lines } from "@oona/aura/bodies/lines";
import { Mic, Square } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";
import { AuraPrompt } from "@/lib/aura/prompt";
import { demoVoice, useLevel, type LevelSource } from "./voice-level";

const ACTIONS = [listening] as const;

// Inside a chat, voice stays small: the beam's line on the box's bottom edge follows your
// level, and its mark listens as a small ring. The conversation is still the main thing.
export default function VoiceChatBox() {
  const [voice, setVoice] = useState<LevelSource | null>(null);
  const level = useLevel(voice);
  const on = voice !== null;
  return (
    <AuraPrompt
      onSubmit={(event) => event.preventDefault()}
      className="aura-beam w-full max-w-lg"
      data-beam="line"
      data-busy={on || undefined}
      style={{ "--aura-level": level } as CSSProperties}
      mark={<AuraAgent size={28} body={lines} lines={3} actions={ACTIONS} action={on ? "listening" : "resting"} level={on ? level : null} />}
    >
      <input aria-label="Message" placeholder={on ? "Listening to the demo voice" : "Ask anything"} readOnly={on} />
      <Button
        type="button"
        size="icon"
        variant={on ? "default" : "ghost"}
        className="rounded-full"
        aria-pressed={on}
        aria-label={on ? "Stop talking" : "Talk"}
        onClick={() => setVoice(on ? null : () => demoVoice())}
      >
        {on ? <Square /> : <Mic />}
      </Button>
    </AuraPrompt>
  );
}
