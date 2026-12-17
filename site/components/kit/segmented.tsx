"use client";

import type { CSSProperties } from "react";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export type Option<T extends string> = readonly [value: T, label: string];

const thumb = (count: number, index: number) => ({ "--aura-seg-n": count, "--aura-seg-i": Math.max(0, index) }) as CSSProperties;

/** A shadcn TabsList as Aura's segmented control: one thumb that slides on the flow spring. */
export function SegmentedTabs<T extends string>({ options, value, className }: { options: readonly Option<T>[]; value: T; className?: string }) {
  return (
    <TabsList className={cn("aura-seg h-8", className)} style={thumb(options.length, options.findIndex(([v]) => v === value))}>
      {options.map(([v, label]) => (
        <TabsTrigger key={v} value={v} className="px-3 text-[13px]">
          {label}
        </TabsTrigger>
      ))}
    </TabsList>
  );
}

/** The same control for a value that is not a tab: buttons with aria-pressed. */
export function SegmentedButtons<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("aura-seg inline-flex h-9 w-full rounded-lg bg-muted p-[3px] sm:w-auto", className)}
      style={thumb(options.length, options.findIndex(([v]) => v === value))}
    >
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          aria-pressed={v === value}
          onClick={() => onChange(v)}
          className="min-w-0 flex-1 rounded-md px-1.5 text-[13px] font-medium whitespace-nowrap text-foreground/60 transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none aria-pressed:text-foreground"
        >
          {text}
        </button>
      ))}
    </div>
  );
}
