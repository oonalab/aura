import { AuraStat } from "@/lib/aura/stat";

// A number that went down is not red: say so in words. If it needs a decision, ask for one
// with the breathing beam and the question, not a coloured verdict.
export default function StatQuiet() {
  return (
    <div className="aura-raised grid w-full max-w-md gap-2 p-3 sm:grid-cols-2">
      <AuraStat label="Saves" value={1204} verdict="in your usual range" />
      <AuraStat label="Shares" value={86} verdict="below your usual" note="vs last 30 days" />
    </div>
  );
}
