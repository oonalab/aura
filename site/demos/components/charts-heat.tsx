import { AuraHeat } from "@/lib/aura/charts";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
// Four weeks of activity, 0 to 1, one row per week.
const ACTIVITY = [
  0.2, 0.5, 0.3, 0.4, 0.6, 0.1, 0.1,
  0.3, 0.7, 0.4, 0.5, 0.6, 0.2, 0.1,
  0.2, 0.6, 0.3, 0.9, 0.7, 0.2, 0.2,
  0.3, 0.5, 0.4, 0.6, 0.5, 0.1, 0.2,
];

// Ink steps for every cell, and one lit cell: the one the agent is pointing at.
export default function ChartsHeat() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <div className="grid grid-cols-7 gap-[3px] text-center" aria-hidden="true">
        {DAYS.map((day) => (
          <span key={day} className="aura-label text-[10px] tracking-normal">
            {day}
          </span>
        ))}
      </div>
      <AuraHeat
        values={ACTIVITY}
        columns={7}
        hot={17}
        label="When your audience was active over four weeks. Thursday evening of the third week was the busiest."
      />
    </div>
  );
}
