"use client";

import { reflow } from "@oona/aura/reflow";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";

const START = ["Founder story", "Night shoot", "Behind the cut", "Launch day"];
let next = 1;

// reflow() measures, runs the change, then animates the difference on the flow spring.
// flushSync makes React's change happen inside it.
export default function MotionReflow() {
  const list = useRef<HTMLUListElement>(null);
  const [rows, setRows] = useState(START);
  const change = (to: string[]) => reflow(list.current!, () => flushSync(() => setRows(to)));

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <ul ref={list} className="aura-panel flex flex-col gap-1.5 p-1.5">
        {rows.map((row) => (
          <li key={row} className="aura-raised px-4 py-2.5 text-sm">
            {row}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap justify-center gap-2">
        <Button size="sm" variant="outline" onClick={() => change([rows[0], `New idea ${next++}`, ...rows.slice(1)])}>
          Add
        </Button>
        <Button size="sm" variant="outline" onClick={() => change([...rows].reverse())}>
          Reverse
        </Button>
        <Button size="sm" variant="outline" onClick={() => change(rows.slice(1))} disabled={rows.length < 2}>
          Remove first
        </Button>
      </div>
    </div>
  );
}
