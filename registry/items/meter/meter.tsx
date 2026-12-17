import type { ComponentProps, CSSProperties } from "react";

export interface AuraMeterProps extends Omit<ComponentProps<"div">, "children"> {
  /** How far along, from 0 to 1. */
  value: number;
  /** What is being measured, for assistive technology: "Uploading 12 clips". */
  label: string;
}

/**
 * A bar for a real, measured fraction: an upload, an export, storage used.
 *
 * Always ink. Agent work has no known length, so it never gets a meter; show it with
 * `AuraWork`. Exposed as a progress bar with the value as a percentage.
 */
export function AuraMeter({ value, label, className, style, ...props }: AuraMeterProps) {
  const clamped = Math.min(1, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped * 100)}
      className={["aura-meter", className].filter(Boolean).join(" ")}
      style={{ "--aura-v": clamped, ...style } as CSSProperties}
      {...props}
    >
      <i />
    </div>
  );
}
