import { AuraStat } from "@/lib/aura/stat";

// The number stays ink. The verdict says what it means in words, and the note says what it
// is measured against.
export default function StatVerdict() {
  return (
    <div className="aura-raised w-full max-w-xs p-3">
      <AuraStat label="Reach this week" value={48204} verdict="4.2× your usual" note="vs last 30 days" />
    </div>
  );
}
