"use client";

import { listening, speaking, thinking } from "@oona/aura/actions/ring";
import { announce } from "@oona/aura/announce";
import { lines } from "@oona/aura/bodies/lines";
import { ArrowUp, Mic, Square } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";
import { demoVoice, openMicrophone, useLevel, type LevelSource, type Microphone } from "./voice-level";

// A module constant: a new array on every render would rebuild the agent. The ring-shaped
// actions carry the usual names, so the rest of the code does not change.
const ACTIONS = [listening, thinking, speaking] as const;
const QUESTION = "When should the sourdough reel go out this week?";
const ANSWER = "Thursday at six. Your audience is busiest then, and nothing else of yours goes out that evening.";
const WORD_MS = 320;
const MIC_LIMIT_MS = 12000;

type Phase = "resting" | "listening" | "thinking" | "speaking";
type Input = "demo" | "microphone";

const STATE: Record<Phase, string> = { resting: "Ready", listening: "Listening", thinking: "Thinking", speaking: "Speaking" };
const INPUTS: [Input, string][] = [
  ["demo", "Demo voice"],
  ["microphone", "Microphone"],
];
/** Wait, but stop early when any signal aborts. Never rejects. */
function sleep(ms: number, ...signals: AbortSignal[]) {
  return new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, ms);
    const stop = () => (clearTimeout(timer), resolve());
    signals.forEach((signal) => (signal.aborted ? stop() : signal.addEventListener("abort", stop, { once: true })));
  });
}

/** Show `text` a word at a time, until it is all out or a signal aborts. */
async function speakOut(text: string, show: (words: string) => void, ...signals: AbortSignal[]) {
  const words = text.split(" ");
  for (let i = 1; i <= words.length && !signals.some((s) => s.aborted); i++) {
    show(words.slice(0, i).join(" "));
    await sleep(WORD_MS, ...signals);
  }
}

export default function VoiceMode() {
  const [phase, setPhase] = useState<Phase>("resting");
  const [input, setInput] = useState<Input>("demo");
  const [source, setSource] = useState<LevelSource | null>(null);
  const [heard, setHeard] = useState("");
  const [said, setSaid] = useState("");
  const [note, setNote] = useState("");
  const level = useLevel(source);
  const session = useRef<AbortController | null>(null);
  const turn = useRef<AbortController | null>(null);
  const mic = useRef<Microphone | null>(null);

  const closeMic = () => {
    mic.current?.close();
    mic.current = null;
  };
  // Leaving the page ends the session and lets the microphone go.
  useEffect(() => () => (session.current?.abort(), closeMic()), []);

  async function start() {
    const stop = (session.current = new AbortController()).signal;
    const send = (turn.current = new AbortController()).signal;
    setHeard("");
    setSaid("");
    setNote("");
    setPhase("listening");
    let voice = demoVoice(1);
    if (input === "microphone") {
      try {
        mic.current = await openMicrophone();
        voice = mic.current.read;
      } catch {
        // Refused, missing or unsupported: carry on with the demo voice and say so.
        setInput("demo");
        setNote("The microphone is not available, so the demo voice is speaking for you.");
      }
    }
    if (stop.aborted) return closeMic();

    // You speak: the bar's bottom edge follows your level. The ring listens to the same level.
    setSource(() => voice);
    const began = performance.now();
    if (mic.current) {
      setHeard("Speak, then press send.");
      await sleep(MIC_LIMIT_MS, stop, send);
      setHeard(`You spoke for ${Math.round((performance.now() - began) / 1000)} s. Your model would hear it now.`);
    } else {
      await speakOut(QUESTION, setHeard, stop, send);
    }
    closeMic();
    setSource(null);
    if (stop.aborted) return;

    setPhase("thinking");
    await sleep(900, stop);
    if (stop.aborted) return;

    // The agent speaks: the ring takes its own level. In an app this is your playback's analyser.
    setPhase("speaking");
    setSource(() => demoVoice(2));
    await speakOut(ANSWER, setSaid, stop);
    setSource(null);
    setPhase("resting");
    if (!stop.aborted) announce(ANSWER);
  }

  function press() {
    if (phase === "resting") void start();
    else if (phase === "listening") turn.current?.abort();
    else {
      session.current?.abort();
      closeMic();
      setSource(null);
      setPhase("resting");
    }
  }

  const live = phase === "listening" || phase === "speaking";
  const label = phase === "resting" ? "Talk" : phase === "listening" ? "Send" : "Stop";
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-7">
      <div className="flex w-full flex-wrap items-center justify-between gap-3">
        {/* The state in words, with no light: none of these phases needs the person. */}
        <p role="status" className="aura-label">
          {STATE[phase]}
        </p>
        <div
          role="group"
          aria-label="Voice input"
          className="aura-seg inline-flex h-9 rounded-lg bg-background p-[3px]"
          style={{ "--aura-seg-n": 2, "--aura-seg-i": input === "demo" ? 0 : 1 } as CSSProperties}
        >
          {INPUTS.map(([value, text]) => (
            <button
              key={value}
              type="button"
              aria-pressed={input === value}
              disabled={phase !== "resting"}
              onClick={() => setInput(value)}
              className="rounded-md px-3 text-[13px] font-medium text-muted-foreground transition-colors aria-pressed:text-foreground disabled:opacity-60"
            >
              {text}
            </button>
          ))}
        </div>
      </div>

      {/* Voice mode is the agent wearing the ring. At rest it listens to silence: one calm ring. */}
      <AuraAgent
        size={208}
        body={lines}
        lines={4}
        actions={ACTIONS}
        action={phase === "resting" ? "listening" : phase}
        level={live ? level : 0}
        className="my-4"
      />

      <div className="flex min-h-28 w-full flex-col gap-3 text-[15px] leading-relaxed">
        <p className="text-muted-foreground">{heard || "Press Talk and ask about your week."}</p>
        <p className="font-medium text-pretty">{said}</p>
      </div>

      {/* Your voice is the beam's line on the bar's bottom edge, lit only while you speak. */}
      <div
        className="aura-beam flex w-full items-center gap-3 rounded-full bg-background p-2 pe-5"
        data-beam="line"
        data-busy={phase === "listening" || undefined}
        style={{ "--aura-level": level } as CSSProperties}
      >
        <Button size="icon" className="size-12 rounded-full" onClick={press} aria-label={label}>
          {phase === "resting" ? <Mic /> : phase === "listening" ? <ArrowUp /> : <Square />}
        </Button>
        <p className="min-w-0 flex-1 text-sm text-muted-foreground">
          {note || (input === "demo" ? "Demo voice: a made-up level, not audio." : "Uses your microphone. Nothing is recorded.")}
        </p>
      </div>
    </div>
  );
}
