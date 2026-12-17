import { AuraBars } from "@/lib/aura/charts";

const VIEWS = [18, 22, 31, 19, 26, 40, 24, 21, 29, 46];

// `strong` draws bars that matter in full ink: here, the days you posted. They are plain
// facts, so they stay ink; only the bar the agent points at is lit.
export default function ChartsStrong() {
  return (
    <div className="w-full max-w-sm">
      <AuraBars
        values={VIEWS}
        strong={[2, 5]}
        lit={9}
        label="Views per day for ten days. The two days you posted are marked; the last day was the highest."
      />
    </div>
  );
}
