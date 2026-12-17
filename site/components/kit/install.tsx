"use client";

import { useEffect, useState } from "react";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { CopyButton } from "./copy-button";
import { SegmentedTabs, type Option } from "./segmented";

type Manager = "npm" | "pnpm" | "yarn" | "bun";

const MANAGERS: readonly Option<Manager>[] = [
  ["npm", "npm"],
  ["pnpm", "pnpm"],
  ["yarn", "yarn"],
  ["bun", "bun"],
];
const RUN: Record<Manager, string> = { npm: "npx", pnpm: "pnpm dlx", yarn: "yarn dlx", bun: "bunx --bun" };
const KEY = "aura-pm";
const EVENT = "aura:pm";

/** The one spelling: `shadcn@latest add @oona/aura/<item>`, or bare `@oona/aura` for the theme. */
export const installCommand = (item: string | undefined, manager: Manager = "npm") =>
  `${RUN[manager]} shadcn@latest add @oona/aura${item ? `/${item}` : ""}`;

function readManager(): Manager {
  try {
    const stored = localStorage.getItem(KEY);
    return MANAGERS.some(([m]) => m === stored) ? (stored as Manager) : "npm";
  } catch {
    return "npm";
  }
}

/**
 * The install command for a registry item, by package manager. The reader's choice is kept and
 * shared by every Install block on the site.
 */
export function Install({ item }: { item?: string }) {
  const [manager, setManager] = useState<Manager>("npm");

  useEffect(() => {
    setManager(readManager());
    const sync = () => setManager(readManager());
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);

  const choose = (next: string) => {
    setManager(next as Manager);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Not kept; this block still switches.
    }
    window.dispatchEvent(new Event(EVENT));
  };

  return (
    <Tabs value={manager} onValueChange={choose} className="my-6 gap-0">
      <div data-code-block="" className="aura-panel overflow-hidden">
        <div className="flex items-center justify-between gap-2 py-1.5 pr-1.5 pl-1.5">
          <SegmentedTabs options={MANAGERS} value={manager} className="bg-transparent" />
          <CopyButton text={installCommand(item, manager)} label="Copy the install command" />
        </div>
        {MANAGERS.map(([m]) => (
          <TabsContent key={m} value={m} className="mt-0">
            <pre className="overflow-x-auto px-4 pt-1 pb-4 font-mono text-[13px] leading-relaxed">
              <code>
                <span className="text-muted-foreground select-none">$ </span>
                {installCommand(item, m)}
              </code>
            </pre>
          </TabsContent>
        ))}
      </div>
    </Tabs>
  );
}
