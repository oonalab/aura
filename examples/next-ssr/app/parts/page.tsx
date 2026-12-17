import { AuraAxis, AuraBars, AuraDelta, AuraHeat } from "../../lib/aura/charts";
import { AuraMessage, AuraThread } from "../../lib/aura/message";
import { AuraMeter } from "../../lib/aura/meter";
import { AuraNumber } from "../../lib/aura/number";
import { AuraPrompt } from "../../lib/aura/prompt";
import { AuraStat } from "../../lib/aura/stat";
import { AuraWork } from "../../lib/aura/work";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const REACH = [12, 18, 15, 22, 19, 25, 21, 24, 88, 31, 27, 29, 33, 35];

/**
 * Every Aura component, rendered on the server. This page exists to prove the install path:
 * the build type-checks each component and prerenders it with no client script. It is
 * unstyled here, because this example does not run Tailwind; the docs site shows the look.
 * No agent is at work on this page, so no chart is lit: `lit` and `hot` mark only what the
 * agent is pointing at.
 */
export default function Parts() {
  return (
    <main style={{ maxWidth: 560, margin: "64px auto", padding: "0 24px", display: "grid", gap: 24 }}>
      <h1>Aura components, server-rendered</h1>
      {/* An ask that does not publish, so its answers act at once. One that posts or spends opens a confirm step. */}
      <AuraWork work={{ state: "waiting", say: "Two cuts fit. Which one should I finish?" }}>
        <button type="button">The before and after</button>
        <button type="button">One take</button>
      </AuraWork>
      <AuraNumber value={48204} />
      <AuraStat label="Reach this week" value={4.2} format={(n) => `${n.toFixed(1)}×`} verdict="above your usual" note="vs last 30 days" />
      <AuraMeter value={0.62} label="Uploading 12 clips" />
      <AuraBars values={REACH} strong={[8]} usual={[15, 30]} baseline={24} predictedFrom={12} label="Reach per day for 14 days. Day 9 was 4.2 times the usual; the last two days are estimates." />
      <AuraBars values={REACH.slice(0, 7)} names={DAYS} strong={[5]} label="Reach by day this week; Saturday was highest." />
      <AuraAxis labels={DAYS} />
      <AuraDelta name="Saves" value={0.38} text="+38%" />
      <AuraHeat values={REACH.map((v) => v / 88)} columns={7} label="Reach by day of week over two weeks; the second Tuesday was highest." />
      <AuraThread>
        <AuraMessage from="you">Why did Tuesday do so well?</AuraMessage>
        <AuraMessage from="agent">It opened on the finished cut.</AuraMessage>
      </AuraThread>
      <AuraPrompt action="/parts">
        <input name="q" aria-label="Ask about your posts" placeholder="Ask about your posts" />
        <button type="submit">Send</button>
      </AuraPrompt>
    </main>
  );
}
