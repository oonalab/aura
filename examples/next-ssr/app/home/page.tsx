import "../../lib/aura/aura.css";
import "./home.css";
import { AuraAxis, AuraBars, AuraDelta } from "../../lib/aura/charts";
import { AuraMeter } from "../../lib/aura/meter";
import { AuraStat } from "../../lib/aura/stat";
import { Conversation } from "./conversation";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const REACH = [12, 48, 15, 22, 19, 31, 21];
const thousands = (value: number): string => `${value}K`;

/**
 * A composed screen: stat tiles, a chart with an axis, and a conversation.
 *
 * A server component. Everything above the conversation is in the HTML response and ships
 * no script: the tiles, the rolling numbers, the chart. Only `Conversation` is a client
 * island. Grey first: no agent is at work on this page, so nothing is lit. The best day is
 * drawn in full ink, the deltas are ink, and every verdict is plain words.
 */
export default function Home() {
  return (
    <div className="aura-home">
      <main>
        <h1>This week</h1>
        <div className="tiles">
          <AuraStat label="Reach" value={48204} verdict="4.2× your usual" note="vs last 30 days" />
          <AuraStat label="Saves" value={1204} verdict="in your usual range" note="vs last 30 days" />
          <AuraStat label="Watch time" value={0.71} format={{ style: "percent" }} verdict="below your usual">
            <AuraMeter value={0.71} label="Average watch time" />
          </AuraStat>
        </div>
        <section className="aura-panel panel" aria-label="Reach by day">
          <span className="aura-label">Reach by day</span>
          <AuraBars values={REACH} names={DAYS} format={thousands} strong={[1]} usual={[14, 26]} label="Reach by day this week, in thousands. Tuesday was highest, at 48 thousand." />
          <AuraAxis labels={DAYS} />
          <AuraDelta name="Saves" value={0.38} text="+38%" />
          <AuraDelta name="Watch time" value={-0.22} text="−22%" />
        </section>
        <Conversation />
      </main>
    </div>
  );
}
