import { AuraBars } from "@/lib/aura/charts";

const FOLLOWERS = [120, 135, 150, 148, 171, 190, 210, 232];

// From `predictedFrom` on, bars are the agent's estimate: dashed, with a faint violet tint.
// The dash carries the meaning; the tint only says the agent made it. Nothing else is lit.
export default function ChartsPredicted() {
  return (
    <div className="w-full max-w-sm">
      <AuraBars
        values={FOLLOWERS}
        predictedFrom={5}
        label="New followers per week for eight weeks. The last three weeks are estimates, rising to about 230."
      />
    </div>
  );
}
