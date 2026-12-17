"use client";

import { writing } from "@oona/aura/actions/writing";
import { announce } from "@oona/aura/announce";
import { suggest } from "@oona/aura/cocreate";
import { meaning } from "@oona/aura/paints";
import { createTraveller, type Point, type Traveller } from "@oona/aura/presence";
import { caretPoint, write } from "@oona/aura/presence/moves";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraAgent } from "@/lib/aura/agent";

// Module constants: a new array or paint on every render would rebuild the agent.
const ACTIONS = [writing] as const;
const PAINT = meaning();
const MARK = 24;
const OPENING = "Our spring menu starts on Monday. There are six new bakes, and";
const ENDINGS = [
  " every one of them starts with the same sourdough starter.",
  " the first batch comes out of the oven at seven.",
  " we would love to know which one you try first.",
];
const DRAFTS = [
  "Come early for the rhubarb buns. We bake forty a morning, and on Saturday they were gone by nine.",
  "If you are ordering for an office, tell us the day before and we will have a box ready at the counter.",
];

type Owner = "agent" | "you";
interface Paragraph {
  id: number;
  owner: Owner;
  writing: boolean;
}

/** Stands in for your model: finishes the word being typed, or the sentence, after a short wait. */
async function complete(text: string, signal: AbortSignal) {
  await new Promise((resolve) => setTimeout(resolve, 300));
  if (signal.aborted) return "";
  const word = /\S*$/.exec(text)![0].toLowerCase();
  const fits = ENDINGS.find((ending) => word && ending.trimStart().startsWith(word));
  if (fits) return fits.trimStart().slice(word.length);
  const ending = ENDINGS[text.length % ENDINGS.length];
  return /\s$/.test(text) ? ending.trimStart() : ending;
}

export default function CoEditing() {
  const [paragraphs, setParagraphs] = useState<Paragraph[]>([]);
  const [action, setAction] = useState("resting");
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLParagraphElement>(null);
  const body = useRef<HTMLSpanElement>(null);
  const home = useRef<HTMLSpanElement>(null);
  const traveller = useRef<Traveller | null>(null);
  const texts = useRef(new Map<number, HTMLElement>());
  const stopWriting = useRef<AbortController | null>(null);

  // The agent's centre, in the scene's own box: just after a caret, or on its home slot.
  const afterCaret = (caret: Point): Point => {
    const frame = root.current!.getBoundingClientRect();
    return { x: caret.x - frame.left + MARK / 2 + 4, y: caret.y - frame.top };
  };
  const homePoint = (): Point => {
    const box = home.current!.getBoundingClientRect();
    const frame = root.current!.getBoundingClientRect();
    return { x: box.left - frame.left + box.width / 2, y: box.top - frame.top + box.height / 2 };
  };
  const goHome = () => {
    setAction("resting");
    void traveller.current?.follow(homePoint);
  };

  useEffect(() => {
    const agent = (traveller.current = createTraveller(body.current!));
    const p = homePoint();
    agent.jump(p.x, p.y);
    // You start, the agent finishes. Tab keeps, Esc dismisses, any other key gives the field back.
    const stop = suggest(field.current!, {
      complete,
      onOffer(text) {
        setAction("writing");
        announce(`Orbi suggests: ${text}. Tab to keep, Escape to dismiss.`);
        // Ride the end of the suggestion as it appears.
        void agent.follow(() => afterCaret(caretPoint(field.current!)));
      },
      onKeep: goHome,
      onDismiss: goHome,
    });
    return () => (stop(), agent.stop(), stopWriting.current?.abort());
  }, []);

  async function draft() {
    const id = paragraphs.length;
    setParagraphs((all) => [...all, { id, owner: "agent", writing: true }]);
    // Wait a frame for the empty paragraph to be in the page.
    await new Promise(requestAnimationFrame);
    const target = texts.current.get(id)!;
    const controller = (stopWriting.current = new AbortController());
    const agent = traveller.current!;
    setAction("writing");
    // Travel to where the paragraph starts. From there the agent is the cursor: write()
    // reports each caret position and the agent sits on it, step by step, like a caret.
    await agent.follow(() => afterCaret(caretPoint(target)));
    await write(target, DRAFTS[id], {
      signal: controller.signal,
      onStep: (caret) => {
        const at = afterCaret(caret);
        agent.jump(at.x, at.y);
      },
    });
    setParagraphs((all) => all.map((p) => (p.id === id ? { ...p, writing: false } : p)));
    announce("Orbi wrote a paragraph. Keep it or discard it.");
    goHome();
  }

  const decide = (id: number, keep: boolean) =>
    setParagraphs((all) => (keep ? all.map((p) => (p.id === id ? { ...p, owner: "you" as Owner } : p)) : all.filter((p) => p.id !== id)));

  const pending = paragraphs.some((p) => p.owner === "agent");
  return (
    <div ref={root} className="aura-raised relative flex w-full flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3">
        <p className="aura-label">Newsletter · draft</p>
        <div className="flex items-center gap-3">
          <span ref={home} aria-hidden className="size-6" />
          <Button size="sm" variant="secondary" className="rounded-full" disabled={pending || paragraphs.length >= DRAFTS.length} onClick={() => void draft()}>
            Write the next paragraph
          </Button>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 px-5 pt-6 pb-5 text-[15px] leading-relaxed sm:px-8">
        <h3 className="text-xl font-semibold tracking-tight">Spring menu launch</h3>
        <p
          ref={field}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-label="Opening paragraph"
          aria-multiline="false"
          onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
          className="outline-none"
        >
          {OPENING}
        </p>
        {paragraphs.map((p) => (
          // The text stays dimmed while it is the agent's. Once written, the block breathes: the agent asks.
          <div
            key={p.id}
            data-beam="breathe"
            data-busy={(p.owner === "agent" && !p.writing) || undefined}
            className="aura-beam aura-enter -mx-2 flex flex-col gap-2 rounded-md px-2 py-1"
          >
            <p
              ref={(el) => void (el ? texts.current.set(p.id, el) : texts.current.delete(p.id))}
              className="aura-owner-text min-h-[1lh]"
              data-owner={p.owner}
              // Any click in the text stops the agent mid-word; what it wrote stays.
              onPointerDown={() => p.writing && stopWriting.current?.abort()}
            />
            {p.owner === "agent" && !p.writing && (
              <div className="flex items-center gap-2 pb-1">
                <span className="me-auto text-[13px] text-muted-foreground">Orbi wrote this</span>
                <Button size="sm" variant="ghost" onClick={() => decide(p.id, false)}>
                  Discard
                </Button>
                <Button size="sm" onClick={() => decide(p.id, true)}>
                  Keep
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>

      <p className="border-t px-5 py-3 text-[13px] text-muted-foreground">
        Type after the last word and pause. <kbd className="font-mono">Tab</kbd> keeps the suggestion, <kbd className="font-mono">Esc</kbd> dismisses it.
      </p>

      <span ref={body} className="pointer-events-none absolute top-0 left-0 z-10">
        <AuraAgent size={MARK} actions={ACTIONS} action={action} paint={PAINT} />
      </span>
    </div>
  );
}
