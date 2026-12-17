import type { ComponentProps, CSSProperties } from "react";

export interface AuraNumberProps extends Omit<ComponentProps<"span">, "children"> {
  /**
   * The number to show. When it changes, each digit rolls to its new value. A string is
   * shown as written, for a figure you have already formatted (`"4.2×"`, `"+38%"`).
   */
  value: number | string;
  /** `Intl.NumberFormat` options, or your own formatter (`(n) => "4.2×"`). */
  format?: Intl.NumberFormatOptions | ((value: number) => string);
  /** A fixed locale, so the server and the browser print the same digits. Defaults to `"en-US"`. */
  locale?: string;
}

/**
 * A number whose digits roll to their new value instead of being swapped.
 *
 * Assistive technology reads the formatted number as ordinary text; the rolling digits are
 * decoration. Digits are keyed from the right, so the ones column stays the ones column
 * when the number gains a digit. Renders on the server; no script of its own.
 */
export function AuraNumber({ value, format, locale = "en-US", className, ...props }: AuraNumberProps) {
  const text = typeof value === "string" ? value : typeof format === "function" ? format(value) : new Intl.NumberFormat(locale, format).format(value);
  const chars = Array.from(text);
  return (
    <span className={["aura-roll aura-num", className].filter(Boolean).join(" ")} {...props}>
      <span className="sr-only">{text}</span>
      {chars.map((char, index) => {
        const fromRight = chars.length - 1 - index;
        return char >= "0" && char <= "9" ? (
          <span key={fromRight} aria-hidden="true" data-digit="" style={{ "--aura-d": char, "--aura-k": fromRight } as CSSProperties} />
        ) : (
          <span key={fromRight} aria-hidden="true">
            {char}
          </span>
        );
      })}
    </span>
  );
}
