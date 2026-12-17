import { AuraBars } from "@/lib/aura/charts";

const SAVES = [42, 38, 51, 47, 112, 44, 40];

// Every bar is quiet ink. `lit` lights the one bar the agent is pointing at in its reply,
// and `label` says the finding in a sentence. With no agent in the view, leave it out.
export default function ChartsBars() {
  return (
    <div className="w-full max-w-sm">
      <AuraBars values={SAVES} lit={4} label="Saves per day this week. Friday had more than twice the usual." />
    </div>
  );
}
