import { resting, still } from "@oona/aura/agent";
import { lines } from "@oona/aura/bodies/lines";
import { Reply } from "./reply";

/**
 * A server component. Two ways to put the agent in the first paint:
 *
 * 1. `still()` directly: a static mark, no client script at all.
 * 2. `AuraAgent` (in `reply.tsx`): Next.js renders its SVG still on the server, then the
 *    canvas takes over after hydration.
 */
export default function Page() {
  return (
    <main style={{ maxWidth: 560, margin: "64px auto", padding: "0 24px" }}>
      <h1 style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 28 }}>
        {/* Static: the string is built on the server and never hydrated. */}
        <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: still(resting, { size: 32, body: lines }) }} />
        Aura with Next.js
      </h1>
      <p>View source: both marks on this page are in the HTML response as inline SVG.</p>
      <Reply />
    </main>
  );
}
