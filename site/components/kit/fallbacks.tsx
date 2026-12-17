import { Children, isValidElement, type ReactElement, type ReactNode } from "react";

/** The settings and situations every part answers for, in the order every page lists them. */
const ROWS = {
  motion: "Reduced motion",
  reader: "Screen readers",
  keyboard: "Keyboard",
  server: "Before script runs",
  transparency: "Reduced transparency",
  contrast: "Contrast and forced colours",
} as const;

type Row = keyof typeof ROWS;
const ORDER = Object.keys(ROWS) as Row[];

export interface FallbackProps {
  /** Which setting this line answers: motion, reader, keyboard, server, transparency or contrast. */
  for: Row;
  /** One or two sentences, Markdown allowed. */
  children: ReactNode;
}

/** One line of <Fallbacks>. Only meaningful inside it. */
export function Fallback({ for: row, children }: FallbackProps) {
  return (
    <div className="grid gap-1 px-4 py-3.5 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-4">
      <dt className="aura-label pt-1 text-[11px]">{ROWS[row]}</dt>
      <dd className="text-[15px] leading-relaxed [&>p]:my-0 [&>p+p]:mt-2">{children}</dd>
    </div>
  );
}

/**
 * "Accessibility and fallbacks": one line per setting, always in the same order whatever order
 * the page writes them in. Include only the rows that apply; a part with no glass has no
 * transparency row.
 */
export function Fallbacks({ children }: { children: ReactNode }) {
  const rows = Children.toArray(children)
    .filter((child): child is ReactElement<FallbackProps> => isValidElement<FallbackProps>(child) && typeof child.props.for === "string")
    .sort((a, b) => ORDER.indexOf(a.props.for) - ORDER.indexOf(b.props.for));
  return <dl className="aura-panel my-6 flex flex-col divide-y divide-background p-1">{rows}</dl>;
}
