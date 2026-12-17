import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface StageProps {
  /** The live demo. In MDX, pass `demo="<chapter>/<name>"` instead and it is placed here. */
  children?: ReactNode;
  /** `demos/<chapter>/<name>.tsx`, rendered inside. Read by the MDX plugin. */
  demo?: string;
  /** Minimum height in px. Defaults to 420. */
  minHeight?: number;
  /** A short line under the stage: what to do, or what is running. */
  caption?: ReactNode;
  className?: string;
}

/**
 * The live area that opens every page: the real part, running, before any prose. Agents inside
 * pause themselves when scrolled out of view or in a hidden tab, so a stage costs nothing off
 * screen.
 */
export function Stage({ children, minHeight = 420, caption, className }: StageProps) {
  return (
    <figure className="mb-12 flex flex-col gap-3">
      <div
        className={cn("aura-panel relative isolate grid place-items-center overflow-hidden rounded-aura-tile p-6 sm:p-10", className)}
        style={{ minHeight }}
      >
        {children}
      </div>
      {caption && <figcaption className="px-1 text-[13px] text-muted-foreground">{caption}</figcaption>}
    </figure>
  );
}
