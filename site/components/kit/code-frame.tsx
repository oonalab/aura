import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";

/**
 * Classes for a Shiki `pre` (from rehype-pretty-code or `codeToHtml`): the two themes switch
 * with `.dark`, lines span the full width so a highlighted line reads as a band.
 */
export const PRE_CLASSES = cn(
  "overflow-x-auto py-4 font-mono text-[13px] leading-[1.7] [tab-size:2]",
  "[&_span]:text-(--shiki-light) dark:[&_span]:text-(--shiki-dark)",
  "[&_code]:grid [&_code]:min-w-full [&_code]:w-max [&_[data-line]]:min-h-[1lh] [&_[data-line]]:px-4",
  "[&_[data-highlighted-line]]:bg-foreground/[0.06] [&_[data-highlighted-line]]:shadow-[inset_2px_0_0_var(--aura-blue-mark)]",
  "[&_[data-highlighted-chars]]:rounded-sm [&_[data-highlighted-chars]]:bg-foreground/10",
);

/**
 * The frame every code block shares: a muted panel, an optional title, and a copy button that is
 * always visible. `children` is the `pre`.
 */
export function CodeFrame({ title, text, children, className }: { title?: ReactNode; text?: string; children: ReactNode; className?: string }) {
  return (
    <div data-code-block="" className={cn("aura-panel group relative my-6 overflow-hidden", className)}>
      {title ? (
        <div className="flex h-10 items-center justify-between gap-2 pr-1 pl-4">
          <span className="truncate font-mono text-xs text-muted-foreground">{title}</span>
          <CopyButton text={text} />
        </div>
      ) : (
        <CopyButton text={text} className="absolute top-2 right-2 z-10" />
      )}
      {children}
    </div>
  );
}
