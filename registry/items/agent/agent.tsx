"use client";

import { createAgent, still, type Action, type Agent, type AgentPaint, type Body, type Paint } from "@oona/aura/agent";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ComponentProps } from "react";

export interface AuraAgentProps extends Omit<ComponentProps<"span">, "children"> {
  /** The actions this agent can take. Pass a stable array (a module constant). `resting` is built in. */
  actions?: readonly Action[];
  /** The current action, by name. Changing it morphs the body. Defaults to `"resting"`. */
  action?: string;
  /** Size in CSS pixels. Defaults to `20`. */
  size?: number;
  /** How the agent is drawn: the dotted sphere by default, or `lines` / `dottedLines` from `@oona/aura/bodies/*`. */
  body?: Body;
  /** How many lines the body is made of, from 1 up to what the size allows (6, 9 or 12). Defaults to all. */
  lines?: number;
  /**
   * `mono` draws in the text colour; `accent` lights active dots in `--primary`; or a paint
   * from `@oona/aura/paints`. Pass a stable function (a module constant), not one made
   * during render.
   */
  paint?: AgentPaint | Paint;
  /** Softness of the body, 0 to 1. Defaults to `0.4`. */
  fluid?: number;
  /** A level from 0 to 1 for actions that react to a voice or a stream. */
  level?: number | null;
  /**
   * Adds a blurred halo behind the body when `paint` is a function, for the `glow` paint
   * from `@oona/aura/paints/glow` to fill. Its strength follows `--aura-bloom`. Defaults to
   * `false`.
   */
  bloom?: boolean;
}

const NO_ACTIONS: readonly Action[] = [];

/** How every agent below a provider is drawn, unless its own props say otherwise. */
export type AuraAgentDefaults = Pick<AuraAgentProps, "body" | "lines" | "paint" | "fluid" | "bloom">;

const Defaults = createContext<AuraAgentDefaults>({});

/**
 * App-wide settings for the agent: one body, one paint, for every `AuraAgent` inside it.
 * Pass a stable `value` (a module constant); changing it redraws every agent below.
 */
export const AuraAgentProvider = Defaults.Provider;

/**
 * The Aura agent: one body that morphs between actions.
 *
 * The server sends a sized SVG still, so the mark is in the first paint and nothing shifts.
 * The canvas takes over once mounted, draws only while on screen, and keeps a single still
 * frame under reduced motion. Decorative by default: pass `aria-label` and `role="img"` when
 * no text beside it says what the agent is doing.
 */
export function AuraAgent({ actions = NO_ACTIONS, action = "resting", size = 20, level = null, style, ...own }: AuraAgentProps) {
  const defaults = useContext(Defaults);
  const { body = defaults.body, lines = defaults.lines, paint = defaults.paint ?? "mono", fluid = defaults.fluid ?? 0.4, bloom = defaults.bloom ?? false, ...props } = own;
  const halo = bloom && typeof paint === "function";
  const canvas = useRef<HTMLCanvasElement>(null);
  const agent = useRef<Agent | null>(null);
  const placeholder = useRef<HTMLSpanElement>(null);
  // The first action only: the still is what the server paints before the canvas exists.
  const [first] = useState(action);
  const markup = useMemo(
    () => still(actions.find((a) => a.name === first), { size, body, lines, fluid }),
    [actions, first, size, body, lines, fluid],
  );

  useEffect(() => {
    if (!canvas.current) return;
    const created = createAgent(canvas.current, { size, body, lines, actions, action: first, paint, fluid });
    agent.current = created;
    // The canvas has drawn the same frame as the still, so the still can go.
    const shown = placeholder.current;
    if (shown) shown.hidden = true;
    return () => {
      created.destroy();
      agent.current = null;
      if (shown) shown.hidden = false;
    };
  }, [actions, first, size, body, lines, paint, fluid]);

  useEffect(() => {
    agent.current?.set(action);
  }, [action]);

  useEffect(() => {
    agent.current?.level(level);
  }, [level]);

  // The paint finds the halo canvas on its next frame; redraw now in case none is coming.
  useEffect(() => {
    agent.current?.refresh();
  }, [halo]);

  return (
    <span
      aria-hidden={props["aria-label"] ? undefined : true}
      data-aura-action={action}
      data-aura-body={body?.name ?? "sphere"}
      {...props}
      style={{ position: "relative", display: "inline-block", width: size, height: size, flex: "none", ...style }}
    >
      <span ref={placeholder} style={{ position: "absolute", inset: 0 }} dangerouslySetInnerHTML={{ __html: markup }} />
      {/* The halo: the paint copies each frame here and CSS blurs it. It must sit just before the canvas. */}
      {halo && (
        <canvas
          aria-hidden
          className="aura-agent-bloom"
          style={{
            position: "absolute",
            inset: 0,
            width: size,
            height: size,
            pointerEvents: "none",
            filter: `blur(${Math.round(size * 0.08)}px) saturate(1.8)`,
            opacity: "min(1, calc(var(--aura-bloom, 0.6) * 1.6))",
            mixBlendMode: "plus-lighter",
          }}
        />
      )}
      <canvas ref={canvas} style={{ position: "absolute", inset: 0, display: "block" }} />
    </span>
  );
}
