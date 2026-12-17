"use client";

import { searching } from "@oona/aura/actions/searching";
import { writing } from "@oona/aura/actions/writing";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraWork, type AuraWorkInfo } from "@/lib/aura/work";

const ACTIONS = [writing, searching] as const;
const SAYS = ["Cutting the intro", "Matching captions to the cut", "Checking the last ten seconds"];
const RESET_MS = 16000;

interface Row {
  title: string;
  when: string;
  work?: AuraWorkInfo;
  answers?: string[];
  then?: { say: string; fact: string };
  fact?: string;
}

function seed(): Row[] {
  return [
    { title: "Studio tour", when: "Thu 18:00", work: { state: "working", action: "writing", startedAt: Date.now() - 42_000, thoughts: ["The first take runs four seconds long.", "Trimming to the line about the empty room."] } },
    { title: "Launch teaser", when: "Fri 09:30", work: { state: "waiting", say: "Which frame should be the cover?" }, answers: ["Frame 212", "Frame 340"], then: { say: "Setting the cover", fact: "Scheduled" } },
    { title: "Q&A recap", when: "Mon 12:00", fact: "Posted" },
    { title: "Behind the scenes", when: "No date", fact: "Draft" },
    { title: "Spring sale", when: "Tue 17:00", work: { state: "stopped", say: "Didn't go out. The caption is 40 characters over the limit." }, answers: ["Shorten it"], then: { say: "Shortening the caption", fact: "Ready" } },
  ];
}

// Only the rows that need the person are lit. Working rows show the mark and its line, no beam.
export default function StatusList() {
  const [rows, setRows] = useState(seed);
  const [beat, setBeat] = useState(0);
  const [touched, setTouched] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const timer = setInterval(() => setBeat((b) => b + 1), 2600);
    return () => (clearInterval(timer), timers.current.forEach(clearTimeout));
  }, []);
  useEffect(() => {
    if (!touched) return;
    const timer = setTimeout(() => setRows(seed()), RESET_MS);
    return () => clearTimeout(timer);
  }, [touched]);

  const update = (i: number, row: Partial<Row>) => setRows((all) => all.map((r, k) => (k === i ? { ...r, ...row } : r)));
  function answer(i: number) {
    const then = rows[i].then!;
    update(i, { work: { state: "working", action: "searching", say: then.say, startedAt: Date.now() } });
    timers.current.push(setTimeout(() => update(i, { work: undefined, fact: then.fact }), 3200));
    setTouched((t) => t + 1);
  }

  return (
    <ul className="flex w-full max-w-md flex-col gap-2">
      {rows.map((row, i) => {
        const state = row.work?.state;
        const asks = state === "waiting" || state === "stopped";
        return (
          <li
            key={row.title}
            data-busy={asks || undefined}
            data-beam={state === "stopped" ? "still" : state === "waiting" ? "breathe" : undefined}
            data-aura-light={state === "stopped" ? "coral" : undefined}
            className="aura-raised aura-beam flex flex-col gap-2 p-3"
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-medium">{row.title}</span>
              <span className="aura-num text-xs text-muted-foreground">{row.when}</span>
            </div>
            {row.work ? (
              <AuraWork work={{ say: SAYS[beat % SAYS.length], ...row.work }} actions={ACTIONS} zoom="line" className={asks ? "w-full" : undefined}>
                {row.answers?.map((text, k) => (
                  <Button key={text} size="sm" variant={k ? "ghost" : "default"} onClick={() => answer(i)}>
                    {text}
                  </Button>
                ))}
              </AuraWork>
            ) : (
              <span className="w-fit rounded-md border px-2 py-0.5 text-xs font-medium text-muted-foreground">{row.fact}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
