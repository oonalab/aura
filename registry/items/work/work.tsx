"use client";

import type { Action } from "@oona/aura/agent";
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { AuraAgent } from "./agent";

/** Where the work is: running, waiting on the person, stopped, or finished. */
export type AuraWorkState = "working" | "waiting" | "stopped" | "done";

/** How closely the work is shown, from the mark alone to everything so far. */
export type AuraWorkZoom = "pulse" | "line" | "thought" | "trace";

/** One description of a job. It feeds every zoom. */
export interface AuraWorkInfo {
  state: AuraWorkState;
  /** The agent's action while working, by name. It must be one of `actions`. The mark rests otherwise. */
  action?: string;
  /** What it is doing now, in one plain sentence. Change it at real steps only. While `waiting` it is the question; while `stopped`, the reason. */
  say?: string;
  /** Its thinking out loud, oldest first. Shown at `thought` (the last few) and `trace` (all). */
  thoughts?: readonly string[];
  /** When the job started, in epoch milliseconds. Without it the clock starts when the part first sees the work. */
  startedAt?: number;
  /** When the job finished or stopped, in epoch milliseconds. Without it the clock stops when the state leaves `working`. */
  endedAt?: number;
}

export interface AuraWorkProps extends Omit<ComponentProps<"div">, "children"> {
  /** The job: its state, what it says, what it thinks and when it started. */
  work: AuraWorkInfo;
  /** `auto` zooms in as time passes and folds to one line when done. A fixed zoom holds. Defaults to `"auto"`. */
  zoom?: AuraWorkZoom | "auto";
  /** The actions the mark can take. Pass a stable array (a module constant). */
  actions?: readonly Action[];
  /**
   * The answers: buttons you supply, shown beside `say` while the state is `waiting` or
   * `stopped`, and not rendered in any other state. They sit outside the zoom button, so
   * each is its own tab stop. An answer that publishes or spends should open a confirm step.
   */
  children?: ReactNode;
}

const SHOW_AFTER = 300;
const LINE_AFTER = 2000;
const THOUGHT_AFTER = 8000;
const THOUGHTS_AT_THOUGHT = 3;
const ORDER: readonly AuraWorkZoom[] = ["pulse", "line", "thought", "trace"];
const NO_ACTIONS: readonly Action[] = [];
const NO_THOUGHTS: readonly string[] = [];

/**
 * The zoom `auto` shows. Nothing for the first 300 ms, the mark to 2 s, the line to 8 s, then
 * the thinking. Waiting, stopped and done all hold one line. `null` means show nothing yet.
 */
export function zoomFor(elapsedMs: number, state: AuraWorkState): AuraWorkZoom | null {
  if (state !== "working") return "line";
  if (elapsedMs < SHOW_AFTER) return null;
  if (elapsedMs < LINE_AFTER) return "pulse";
  return elapsedMs < THOUGHT_AFTER ? "line" : "thought";
}

/** One step closer. Finished work opens straight to the trace and folds back to its line. */
export function nextZoom(zoom: AuraWorkZoom, state: AuraWorkState): AuraWorkZoom {
  if (state === "done") return zoom === "trace" ? "line" : "trace";
  return ORDER[(ORDER.indexOf(zoom) + 1) % ORDER.length];
}

/** Elapsed time as `m:ss`. */
export function formatElapsed(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

const STEP_LABEL: Record<AuraWorkZoom, string> = {
  pulse: "Fold the work",
  line: "Show the work in one line",
  thought: "Show the thinking",
  trace: "Show everything so far",
};

/** Milliseconds since the job started, ticking while it works and frozen after. `null` when unknown. */
function useElapsed({ state, startedAt, endedAt }: AuraWorkInfo): number | null {
  const [elapsed, setElapsed] = useState<number | null>(null);
  const seen = useRef({ start: 0, end: null as number | null, ran: false });

  useEffect(() => {
    const mark = seen.current;
    const now = Date.now();
    if (state === "working") {
      // A new run after one that ended restarts the clock.
      if (!mark.ran || mark.end !== null) Object.assign(mark, { start: now, end: null, ran: true });
    } else mark.end ??= now;

    const start = startedAt ?? (mark.ran ? mark.start : undefined);
    if (start === undefined) return setElapsed(null);
    if (state !== "working") return setElapsed((endedAt ?? mark.end ?? now) - start);

    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const ms = Date.now() - start;
      setElapsed(ms);
      // Wake at the next second, or at the moment the mark first shows.
      timer = setTimeout(tick, ms < SHOW_AFTER ? SHOW_AFTER - ms : 1000 - (ms % 1000));
    };
    tick();
    return () => clearTimeout(timer);
  }, [state, startedAt, endedAt]);

  return elapsed;
}

/**
 * Loading and progress as one part, seen at four zooms: `pulse` (the mark), `line` (the mark,
 * what it is doing and the time), `thought` (plus its last few thoughts) and `trace` (all of
 * it, scrollable). Clicking or pressing Enter steps one zoom closer. `say` is announced
 * politely. No bars, no step counts, no time left.
 *
 * While `waiting` or `stopped` it carries the ask: `say` holds the question or the reason, and
 * `children` the answers. An ask never folds below `line`. AuraWork draws no beam: the surface
 * that holds it does (`aura-beam` with `data-beam="breathe"` for an ask, `"still"` for a stop).
 */
export function AuraWork({ work, zoom = "auto", actions = NO_ACTIONS, className, children, ...props }: AuraWorkProps) {
  const { state, say = "", thoughts = NO_THOUGHTS } = work;
  const elapsed = useElapsed(work);
  // A zoom the person stepped to holds until the state changes.
  const [stepped, setStepped] = useState<{ zoom: AuraWorkZoom; state: AuraWorkState } | null>(null);
  const base = zoom === "auto" ? zoomFor(elapsed ?? 0, state) : zoom;
  const asking = (state === "waiting" || state === "stopped") && children != null && children !== false;
  const held = stepped?.state === state ? stepped.zoom : base;
  // An ask keeps its question in view, so it never folds to the mark alone.
  const shown = asking && (held === null || held === "pulse") ? "line" : held;
  const stepTo = nextZoom(shown ?? "pulse", state);
  const next = asking && stepTo === "pulse" ? "line" : stepTo;
  const open = shown === "thought" || shown === "trace";
  const list = shown === "trace" ? thoughts : thoughts.slice(-THOUGHTS_AT_THOUGHT);
  const first = thoughts.length - list.length;
  const trace = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = trace.current;
    if (el && shown === "trace") el.scrollTop = el.scrollHeight;
  }, [shown, thoughts.length]);

  return (
    <div {...props} data-zoom={shown ?? "none"} data-state={state} className={["aura-work", className].filter(Boolean).join(" ")}>
      <button type="button" aria-label={next === "line" && shown === "trace" ? "Fold to one line" : STEP_LABEL[next]} onClick={() => setStepped({ zoom: next, state })}>
        <AuraAgent size={20} actions={actions} action={state === "working" ? (work.action ?? "resting") : "resting"} />
        <span data-say="">
          <span key={say}>{say}</span>
        </span>
        {elapsed !== null && <time dateTime={`PT${Math.floor(elapsed / 1000)}S`}>{formatElapsed(elapsed)}</time>}
      </button>
      {asking && <div data-ask="">{children}</div>}
      <div data-thoughts="" aria-hidden={!open} inert={!open}>
        <ol ref={trace} aria-label="Thinking" tabIndex={shown === "trace" ? 0 : undefined}>
          {list.map((thought, i) => (
            <li key={first + i}>{thought}</li>
          ))}
        </ol>
      </div>
      <span className="sr-only" role="status">
        {say}
      </span>
    </div>
  );
}
