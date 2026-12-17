"use client";

import { useEffect, useState } from "react";
import { Switch } from "@/components/ui/switch";

const START = [48204, 1312, 96];
const fmt = new Intl.NumberFormat("en-GB");

// Three stat tiles whose numbers keep changing. With aura-num the digits hold still in their columns.
export default function TypeStage() {
  const [values, setValues] = useState(START);
  const [tabular, setTabular] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => setValues((v) => v.map((n, i) => Math.max(1, n + Math.round((Math.random() - 0.45) * [480, 60, 9][i])))), 900);
    return () => clearInterval(timer);
  }, []);

  const tiles = [
    ["Reach this week", fmt.format(values[0])],
    ["New followers", fmt.format(values[1])],
    ["Saves per post", (values[2] / 10).toFixed(1)],
  ];

  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-6">
      <dl className="grid w-full gap-2 sm:grid-cols-3">
        {tiles.map(([name, value]) => (
          <div key={name} className="flex flex-col gap-3 rounded-aura-tile bg-background p-4">
            <dt className="aura-label">{name}</dt>
            <dd className={`text-4xl ${tabular ? "aura-num" : "font-sans font-semibold"}`}>{value}</dd>
          </div>
        ))}
      </dl>
      <label className="flex items-center gap-3 text-sm">
        <Switch className="aura-switch" checked={tabular} onCheckedChange={setTabular} />
        <code className="font-mono text-xs">aura-num</code>
        <span className="text-muted-foreground">{tabular ? "digits hold their columns" : "off: watch the digits jitter"}</span>
      </label>
    </div>
  );
}
