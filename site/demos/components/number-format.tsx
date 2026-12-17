import { AuraNumber } from "@/lib/aura/number";

// `format` takes Intl.NumberFormat options. The locale is fixed ("en-US" unless you pass
// `locale`), so the server and the browser print the same digits.
const ROWS = [
  ["Watched to the end", 0.71, { style: "percent" }],
  ["Reach", 1284000, { notation: "compact" }],
  ["Spent on ads", 412.5, { style: "currency", currency: "EUR" }],
] as const;

export default function NumberFormat() {
  return (
    <dl className="aura-raised flex w-full max-w-sm flex-col gap-3 p-5">
      {ROWS.map(([name, value, format]) => (
        <div key={name} className="flex items-baseline justify-between gap-4">
          <dt className="text-sm text-muted-foreground">{name}</dt>
          <dd>
            <AuraNumber value={value} format={format} className="text-2xl" />
          </dd>
        </div>
      ))}
    </dl>
  );
}
