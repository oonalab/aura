import PROPS from "@/lib/props.generated.json";
import { Ticks } from "./ticks";

interface Prop {
  name: string;
  type: string;
  default: string | null;
  required: boolean;
  description: string;
}

const TABLE = PROPS as Record<string, { description: string; file: string; props: Prop[] }>;

export interface PropsProps {
  /** The component's export name, e.g. "AuraAgent". */
  of: string;
  /** Defaults the code computes in a way the generator cannot read, e.g. `{ body: "sphere" }`. */
  defaults?: Record<string, string>;
  /** Props to leave out. */
  omit?: string[];
}

/**
 * The props of a registry component, generated from its source and JSDoc by
 * scripts/prepare.mjs. A list rather than a wide table, so it reads at phone width.
 */
export function Props({ of, defaults = {}, omit = [] }: PropsProps) {
  const entry = TABLE[of];
  if (!entry) throw new Error(`<Props of="${of}">: no such component in lib/props.generated.json (known: ${Object.keys(TABLE).join(", ")})`);
  const props = entry.props.filter((p) => !omit.includes(p.name));
  return (
    <div className="my-6 flex flex-col gap-3">
      <dl className="aura-panel flex flex-col divide-y divide-background p-1">
        {props.map((prop) => {
          const fallback = defaults[prop.name] ?? prop.default;
          return (
            <div key={prop.name} className="flex flex-col gap-1.5 px-4 py-3.5">
              <dt className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <code className="font-mono text-[13px] font-semibold">
                  {prop.name}
                  {prop.required && <span className="text-muted-foreground">*</span>}
                </code>
                <code className="font-mono text-xs break-all text-muted-foreground">{prop.type}</code>
                {fallback && (
                  <span className="ml-auto font-mono text-xs text-muted-foreground">
                    <span className="aura-label mr-1.5 text-[10px]">Default</span>
                    {fallback}
                  </span>
                )}
              </dt>
              {prop.description && (
                <dd className="text-sm leading-relaxed text-muted-foreground">
                  <Ticks text={prop.description} />
                </dd>
              )}
            </div>
          );
        })}
      </dl>
      <p className="px-1 text-[13px] text-muted-foreground">
        Generated from <code className="font-mono text-xs">{entry.file}</code>. Other props pass through to the root element.
      </p>
    </div>
  );
}
