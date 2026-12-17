"use client";

import { useId, type ReactNode } from "react";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { LiveCode } from "./live-code";
import { SegmentedButtons, type Option } from "./segmented";

/**
 * A playground: the live stage, a column of controls, and code that rewrites itself from the
 * control values. The demo owns the state; this only lays it out.
 */
export function PlaygroundFrame({ stage, controls, code, minHeight = 360 }: { stage: ReactNode; controls: ReactNode; code: string; minHeight?: number }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="aura-panel grid overflow-hidden rounded-aura-tile md:grid-cols-[minmax(0,1fr)_18.5rem]">
        <div className="relative isolate grid place-items-center p-6" style={{ minHeight }}>
          {stage}
        </div>
        <div className="flex flex-col gap-5 bg-background/40 p-5 md:rounded-r-aura-tile">{controls}</div>
      </div>
      <LiveCode code={code} />
    </div>
  );
}

function Field({ label, htmlFor, value, children }: { label: string; htmlFor?: string; value?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="aura-label text-[11px]">
          {label}
        </label>
        {value !== undefined && <output className="aura-num text-xs text-muted-foreground">{value}</output>}
      </div>
      {children}
    </div>
  );
}

/** A few exclusive options: Aura's segmented control. */
export function SegmentedControl<T extends string>({ label, options, value, onChange }: { label: string; options: readonly Option<T>[]; value: T; onChange: (value: T) => void }) {
  return (
    <Field label={label}>
      <SegmentedButtons label={label} options={options} value={value} onChange={onChange} className="w-full sm:w-full" />
    </Field>
  );
}

/** Many exclusive options (more than fit a segmented control): a wrapping set of chips. */
export function ChoiceControl<T extends string>({ label, options, value, onChange }: { label: string; options: readonly Option<T>[]; value: T; onChange: (value: T) => void }) {
  return (
    <Field label={label}>
      <div role="group" aria-label={label} className="flex flex-wrap gap-1">
        {options.map(([v, text]) => (
          <button
            key={v}
            type="button"
            aria-pressed={v === value}
            onClick={() => onChange(v)}
            className="h-7 rounded-md px-2 font-mono text-[11px] text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-xs"
          >
            {text}
          </button>
        ))}
      </div>
    </Field>
  );
}

/** A number in a range. `format` turns the value into the text shown beside the label. */
export function SliderControl({
  label,
  min,
  max,
  step,
  value,
  onChange,
  format = String,
}: {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
  format?: (value: number) => string;
}) {
  const id = useId();
  return (
    <Field label={label} htmlFor={id} value={format(value)}>
      <Slider id={id} min={min} max={max} step={step} value={[value]} onValueChange={([v]) => onChange(v)} aria-label={label} className="py-1.5" />
    </Field>
  );
}

/** On or off, with Aura's spring switch. */
export function SwitchControl({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-3">
      <label htmlFor={id} className="aura-label text-[11px]">
        {label}
      </label>
      <Switch id={id} className="aura-switch" checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
