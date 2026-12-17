import { AuraBars } from "@/lib/aura/charts";
import { AuraStat } from "@/lib/aura/stat";

const REACH = [12, 18, 15, 22, 19, 25, 61];

// Children go below the verdict: a small chart, a meter. A settled stat has no light, so the
// day the verdict talks about is drawn in full ink, not lit.
export default function StatChildren() {
  return (
    <div className="aura-raised w-full max-w-xs p-3">
      <AuraStat label="Reach today" value={61204} verdict="3× your usual">
        <AuraBars values={REACH} strong={[6]} className="[--aura-chart:56px]" label="Reach for the last seven days; today was about three times the usual." />
      </AuraStat>
    </div>
  );
}
