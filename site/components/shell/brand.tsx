"use client";

import { done } from "@oona/aura/actions/done";
import { searching } from "@oona/aura/actions/searching";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AuraAgent } from "@/lib/aura/agent";
import { onBrandSignal, type BrandAction } from "@/lib/brand-signal";

const ACTIONS = [searching, done] as const;

/** The wordmark with a small live agent: it searches while search is open, and nods when a copy works. */
export function Brand() {
  const [action, setAction] = useState<BrandAction>("resting");

  useEffect(() => {
    let timer = 0;
    const stop = onBrandSignal((next, hold) => {
      window.clearTimeout(timer);
      setAction(next);
      if (hold) timer = window.setTimeout(() => setAction("resting"), hold);
    });
    return () => {
      stop();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <Link href="/" className="flex items-center gap-2 rounded-lg px-1.5 py-1 text-[15px] font-semibold tracking-tight">
      <AuraAgent size={22} actions={ACTIONS} action={action} />
      Aura
    </Link>
  );
}
