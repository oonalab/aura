import type { ComponentProps, ReactNode } from "react";
import { AuraNumber, type AuraNumberProps } from "./number";

export interface AuraStatProps extends Omit<ComponentProps<"div">, "children"> {
  /** What the number is: "Reach this week". */
  label: string;
  /** The number. It stays ink. */
  value: number;
  /** How to print it. See `AuraNumber`. */
  format?: AuraNumberProps["format"];
  /** The agent's reading of the number, in words: "4.2× your usual". */
  verdict?: string;
  /** Small print beside the verdict: "vs last 30 days". */
  note?: ReactNode;
  /** Anything below: a sparkline, a meter. */
  children?: ReactNode;
}

/**
 * A stat tile: a mono label, a rolling number, and a verdict in plain words.
 *
 * Grey first: the tile, the number and the verdict are all on the ladder. Light means the
 * agent is on something, and a settled number has no agent on it.
 */
export function AuraStat({ label, value, format, verdict, note, className, children, ...props }: AuraStatProps) {
  return (
    <div className={["aura-stat", className].filter(Boolean).join(" ")} {...props}>
      <span className="aura-label">{label}</span>
      <AuraNumber value={value} format={format} className="text-3xl" />
      {(verdict || note) && (
        <div data-foot="">
          {verdict && <span data-verdict="">{verdict}</span>}
          {note && <small>{note}</small>}
        </div>
      )}
      {children}
    </div>
  );
}
