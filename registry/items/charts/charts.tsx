import type { ComponentProps, CSSProperties } from "react";

const join = (...names: Array<string | undefined>): string => names.filter(Boolean).join(" ");
const unit = (value: number): number => Math.min(1, Math.max(0, value));

export interface AuraBarsProps extends Omit<ComponentProps<"div">, "children"> {
  /** One number per bar, in the data's own units. */
  values: readonly number[];
  /** What the chart shows, in a sentence: "Reach per day for 14 days; day 9 was 4.2 times the usual". Required: it is the chart for anyone who cannot see it. */
  label: string;
  /** The value at full height. Defaults to the largest value. */
  max?: number;
  /** Index of the one lit bar: the one the agent is pointing at. Leave it out when no agent is in the view. */
  lit?: number;
  /** Indexes drawn in full ink: plain facts that matter, with no light. */
  strong?: readonly number[];
  /** Bars from this index on are the agent's estimate: dashed, with a faint violet tint. */
  predictedFrom?: number;
  /** The usual range, as `[low, high]` in the data's units: a quiet band behind the bars. */
  usual?: readonly [number, number];
  /** A dashed line at this value: a target or an average. */
  baseline?: number;
  /** Start with every bar at zero; remove the prop to let them grow. */
  off?: boolean;
  /**
   * One name per bar ("Mon", "Tue"). With names, each bar can be reached by keyboard and
   * shows its name and value in a tooltip on hover and focus, and the chart becomes a
   * labelled group of items rather than one image.
   */
  names?: readonly string[];
  /** How to print a bar's value in its tooltip. Defaults to `String`. */
  format?: (value: number) => string;
}

/**
 * Bars, grey first.
 *
 * Every bar is quiet ink. Light means the agent: `lit` puts the live gradient on the one bar
 * the agent is pointing at, and `predictedFrom` marks the agent's estimate with a dashed
 * outline as well as colour. Keep the two in separate charts unless the text names both.
 */
export function AuraBars({ values, label, max, lit, strong, predictedFrom, usual, baseline, off = false, names, format = String, className, ...props }: AuraBarsProps) {
  const top = max ?? Math.max(1, ...values);
  const at = (value: number): string => `${(unit(value / top) * 100).toFixed(2)}%`;
  return (
    <div role={names ? "group" : "img"} aria-label={label} data-off={off ? "" : undefined} className={join("aura-bars", className)} {...props}>
      {usual && <span data-band="" style={{ bottom: at(usual[0]), height: at(usual[1] - usual[0]) }} />}
      {values.map((value, index) => (
        <i
          key={index}
          data-live={index === lit ? "" : undefined}
          data-strong={strong?.includes(index) ? "" : undefined}
          data-predicted={predictedFrom !== undefined && index >= predictedFrom ? "" : undefined}
          {...(names && {
            tabIndex: 0,
            role: "img",
            "aria-label": `${names[index]}: ${format(value)}${predictedFrom !== undefined && index >= predictedFrom ? ", estimated" : ""}`,
            "data-tip": `${names[index]} · ${format(value)}`,
          })}
          style={{ "--aura-v": unit(value / top), "--aura-i": index } as CSSProperties}
        />
      ))}
      {baseline !== undefined && <span data-base="" style={{ bottom: at(baseline) }} />}
    </div>
  );
}

export interface AuraAxisProps extends Omit<ComponentProps<"div">, "children"> {
  /** One label per bar. Pass `""` to skip one: label every other day on a narrow chart. */
  labels: readonly string[];
}

/** The x axis for `AuraBars`: mono labels that line up with the bars. Put it right below the chart. */
export function AuraAxis({ labels, className, ...props }: AuraAxisProps) {
  return (
    <div aria-hidden="true" className={join("aura-axis", className)} {...props}>
      {labels.map((text, index) => (
        <span key={index}>{text}</span>
      ))}
    </div>
  );
}

export interface AuraDeltaProps extends Omit<ComponentProps<"div">, "children"> {
  /** What is being compared. */
  name: string;
  /** How far from the baseline, from -1 (far below) to 1 (far above). */
  value: number;
  /** The difference in words or figures: "+38%". Always shown: the direction is never colour alone. */
  text: string;
}

/**
 * One two-sided bar against a baseline, in ink: above your usual grows right in full ink,
 * below grows left in muted ink. `text` always says the direction. Stack several to compare.
 */
export function AuraDelta({ name, value, text, className, ...props }: AuraDeltaProps) {
  return (
    <div className={join("aura-delta", className)} {...props}>
      <span>{name}</span>
      <span data-track="" aria-hidden="true">
        <i data-neg={value < 0 ? "" : undefined} style={{ "--aura-v": unit(Math.abs(value)) } as CSSProperties} />
      </span>
      <span data-value="">{text}</span>
    </div>
  );
}

export interface AuraHeatProps extends Omit<ComponentProps<"div">, "children"> {
  /** One number from 0 to 1 per cell, row by row. */
  values: readonly number[];
  /** What the grid shows, in a sentence. Required. */
  label: string;
  /** Cells per row. Defaults to `12`. */
  columns?: number;
  /** Index of the one lit cell: the one the agent is pointing at. */
  hot?: number;
}

/** A heat grid in ink steps. `hot` lights the one cell the agent is pointing at. */
export function AuraHeat({ values, label, columns = 12, hot, className, style, ...props }: AuraHeatProps) {
  return (
    <div role="img" aria-label={label} className={join("aura-heat", className)} style={{ "--aura-cols": columns, ...style } as CSSProperties} {...props}>
      {values.map((value, index) => (
        <i key={index} data-hot={index === hot ? "" : undefined} style={{ "--aura-v": unit(value) } as CSSProperties} />
      ))}
    </div>
  );
}
