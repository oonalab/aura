import { AuraAxis, AuraBars } from "@/lib/aura/charts";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const REACH = [31, 48, 29, 33, 36, 22, 27];

// With `names`, each bar is reachable by keyboard and shows its name and value on hover and
// focus. `AuraAxis` goes right below, with one label per bar.
export default function ChartsAxis() {
  return (
    <div className="w-full max-w-sm pt-8">
      <AuraBars
        values={REACH}
        names={DAYS}
        format={(n) => `${n}K`}
        lit={1}
        label="Reach by day this week. Tuesday was highest."
      />
      <AuraAxis labels={DAYS} />
    </div>
  );
}
