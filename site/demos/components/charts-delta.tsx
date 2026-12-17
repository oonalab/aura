import { AuraDelta } from "@/lib/aura/charts";

// Above your usual grows right in full ink, below grows left in muted ink. `value` runs from
// -1 to 1, and `text` always says the direction in words.
export default function ChartsDelta() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3" role="list" aria-label="This post against your usual">
      <AuraDelta role="listitem" name="Saves" value={0.38} text="+38%" />
      <AuraDelta role="listitem" name="Shares" value={0.12} text="+12%" />
      <AuraDelta role="listitem" name="Watch time" value={-0.22} text="−22%" />
      <AuraDelta role="listitem" name="Comments" value={-0.05} text="−5%" />
    </div>
  );
}
