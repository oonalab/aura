import { AuraBars } from "@/lib/aura/charts";

const WATCH = [14, 17, 12, 19, 16, 9, 18, 15];

// `usual` is a quiet band behind the bars, `baseline` a dashed line: a target or an average.
// Both are in the data's own units.
export default function ChartsUsual() {
  return (
    <div className="w-full max-w-sm">
      <AuraBars
        values={WATCH}
        max={24}
        usual={[13, 19]}
        baseline={15}
        lit={5}
        label="Seconds watched per post for eight posts. Most sit in the usual 13 to 19 seconds; the sixth fell to 9."
      />
    </div>
  );
}
