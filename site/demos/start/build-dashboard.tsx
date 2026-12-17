"use client";

import { analyzing } from "@oona/aura/actions/analyzing";
import { useEffect, useState } from "react";
import { AuraStat } from "@/lib/aura/stat";
import { AuraWork } from "@/lib/aura/work";

const ACTIONS = [analyzing] as const;

// Numbers stay ink and roll to their new value. Verdicts are plain words; work in progress shows the agent.
export default function BuildDashboard() {
  const [reach, setReach] = useState(18400);
  const [saves, setSaves] = useState(312);

  useEffect(() => {
    const timer = setInterval(() => {
      setReach((n) => n + Math.round(200 + Math.random() * 900));
      setSaves((n) => n + Math.round(Math.random() * 14));
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="grid w-full max-w-md gap-3 sm:grid-cols-2">
      <AuraStat label="Reach this week" value={reach} verdict="2.4× your usual" note="vs last 30 days" />
      <AuraStat label="Saves" value={saves}>
        <AuraWork work={{ state: "working", action: "analyzing", say: "Reading the trend" }} actions={ACTIONS} zoom="line" />
      </AuraStat>
    </div>
  );
}
