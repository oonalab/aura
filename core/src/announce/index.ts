/**
 * Words for what the agent does. The agent is decoration to assistive technology, so its
 * state has to be said: a label for the element, and a polite live region for changes.
 *
 * @module
 */

/**
 * What the agent is doing, as a phrase: `label("thinking")` is `"Aura is thinking"`. Give
 * it to `aria-label` when the agent is the only sign of state.
 */
export const label = (action: string, name = "Aura"): string => `${name} is ${action}`;

/**
 * Say something through a polite live region: "Orbi sorted five posts by lift".
 *
 * One visually hidden region is created on first use and reused, so many parts can announce
 * without stacking regions. The text is cleared first, so saying the same thing twice is
 * heard twice. Polite: it waits for the screen reader to finish what it is saying, and it
 * never takes focus. A no-op without a DOM.
 */
export function announce(text: string): void {
  if (typeof document === "undefined") return;
  let region = document.getElementById("aura-live");
  if (!region) {
    region = document.createElement("div");
    region.id = "aura-live";
    region.setAttribute("role", "status");
    region.setAttribute("aria-live", "polite");
    region.style.cssText = "position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
    document.body.append(region);
  }
  const live = region;
  live.textContent = "";
  setTimeout(() => (live.textContent = text), 50);
}
