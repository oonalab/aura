/** Something the shared loop drives. */
export interface Tickable {
  frame(seconds: number, tick: number): void;
  refresh(): void;
}

/* One requestAnimationFrame loop for every agent on the page. It runs only while at least
   one agent is on screen, and the browser pauses it in hidden tabs. */
const live = new Set<Tickable>();
const all = new Set<Tickable>();
let raf = 0;
let tick = 0;
let watcher: MutationObserver | null = null;
let scheme: MediaQueryList | null = null;
let forced: MediaQueryList | null = null;

function loop(now: number): void {
  raf = 0;
  tick++;
  for (const agent of live) agent.frame(now / 1000, tick);
  if (live.size > 0) raf = requestAnimationFrame(loop);
}

/** Start driving an agent every frame. */
export function start(agent: Tickable): void {
  // No frame loop outside a browser; the agent keeps its first frame.
  if (typeof requestAnimationFrame !== "function") return;
  live.add(agent);
  if (!raf) raf = requestAnimationFrame(loop);
}

/** Stop driving an agent. The loop ends when none are left. */
export function stop(agent: Tickable): void {
  live.delete(agent);
  if (live.size === 0 && raf) {
    cancelAnimationFrame(raf);
    raf = 0;
  }
}

const refreshAll = (): void => {
  for (const agent of all) agent.refresh();
};

/** Re-read an agent's colours when the page theme changes. */
export function watchTheme(agent: Tickable): void {
  all.add(agent);
  if (watcher || typeof MutationObserver !== "function") return;
  watcher = new MutationObserver(refreshAll);
  watcher.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
  if (typeof matchMedia === "function") {
    scheme = matchMedia("(prefers-color-scheme: dark)");
    scheme.addEventListener("change", refreshAll);
    // Forced colours replace the text colour the agent draws in.
    forced = matchMedia("(forced-colors: active)");
    forced.addEventListener("change", refreshAll);
  }
}

/** Stop watching for an agent; the observers are released with the last one. */
export function unwatchTheme(agent: Tickable): void {
  all.delete(agent);
  if (all.size > 0) return;
  watcher?.disconnect();
  watcher = null;
  scheme?.removeEventListener("change", refreshAll);
  scheme = null;
  forced?.removeEventListener("change", refreshAll);
  forced = null;
}
