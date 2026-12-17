import { describe, expect, it } from "vitest";
import type { Action } from "./action.ts";
import { done } from "./actions/done.ts";
import { planning } from "./actions/planning.ts";
import { resting } from "./actions/resting.ts";
import { searching } from "./actions/searching.ts";
import { thinking } from "./actions/thinking.ts";
import { writing } from "./actions/writing.ts";
import { listening } from "./actions/listening.ts";
import { speaking } from "./actions/speaking.ts";
import { recording } from "./actions/recording.ts";
import { organizing } from "./actions/organizing.ts";
import { researching } from "./actions/researching.ts";
import { analyzing } from "./actions/analyzing.ts";
import { summarizing } from "./actions/summarizing.ts";
import { editing } from "./actions/editing.ts";
import { creating } from "./actions/creating.ts";
import { working } from "./actions/working.ts";
import { connecting } from "./actions/connecting.ts";
import { waiting } from "./actions/waiting.ts";
import { stuck } from "./actions/stuck.ts";
import * as ring from "./actions/ring.ts";
import type { Body } from "./body.ts";
import { dottedLines } from "./body/dotted-lines.ts";
import { lines } from "./body/lines.ts";
import { sphere } from "./body/sphere.ts";
import { createAgent } from "./engine.ts";
import { bandFor, computeFrame, createState, MORPH_TOTAL, STRIDE } from "./frame.ts";
import { fibonacci, meridian } from "./math.ts";
import { still } from "./still.ts";

const ACTIONS: Action[] = [resting, thinking, searching, planning, writing, done, listening, speaking, recording, organizing, researching, analyzing, summarizing, editing, creating, working, connecting, waiting, stuck];
// The ring shapes share their names with the wave ones, so they are listed apart.
const RING: Action[] = [ring.listening, ring.speaking, ring.thinking];
const BODIES: Body[] = [sphere, lines, dottedLines];
const SIZES = [20, 64, 132];

const settled = (size: number, body: Body, action: Action, lineCount?: number, t = 2) => {
  const state = createState(size, body, action, lineCount, 0);
  state.level = 0.5;
  computeFrame(state, t, Infinity);
  return state;
};

describe("geometry", () => {
  it("fibonacci places every point on the unit sphere", () => {
    const out = [0, 0, 0];
    for (let i = 0; i < 70; i++) {
      fibonacci(i, 70, out);
      expect(Math.hypot(out[0], out[1], out[2])).toBeCloseTo(1, 6);
    }
  });

  it("meridian places every point on the unit sphere and closes its loop", () => {
    const a = [0, 0, 0];
    const b = [0, 0, 0];
    meridian(2, 6, 0, a);
    meridian(2, 6, 1, b);
    expect(Math.hypot(a[0], a[1], a[2])).toBeCloseTo(1, 6);
    expect(a[0]).toBeCloseTo(b[0], 6);
    expect(a[1]).toBeCloseTo(b[1], 6);
  });
});

describe("createState", () => {
  it("uses all the lines a size allows by default, and caps a request", () => {
    expect(createState(20, sphere, resting).lines).toBe(6);
    expect(createState(64, sphere, resting).lines).toBe(9);
    expect(createState(132, sphere, resting).lines).toBe(12);
    expect(createState(20, lines, resting, 12).lines).toBe(6);
    expect(createState(132, lines, resting, 3).lines).toBe(3);
    expect(createState(132, lines, resting, 0).lines).toBe(1);
  });

  it("sizes the buffer by body: free dots for the sphere, lines × dots for line bodies", () => {
    expect(createState(20, sphere, resting).count).toBe(bandFor(20).dots);
    expect(createState(20, sphere, resting, 2).count).toBe(bandFor(20).dots);
    expect(createState(64, lines, resting, 5).count).toBe(5 * bandFor(64).along);
    expect(createState(64, dottedLines, resting).count).toBe(9 * bandFor(64).along);
  });
});

describe.each(BODIES.map((b) => [b.name, b] as const))("%s body", (_, body) => {
  it.each([...ACTIONS.map((a) => [a.name, a] as const), ...RING.map((a) => [`ring ${a.name}`, a] as const)])("%s keeps every dot finite and near the body, for any number of lines", (__, action) => {
    for (const size of SIZES) {
      for (const lineCount of [1, 2, 3, 5, undefined]) {
        for (const t of [0.7, 9.3]) {
          const { points, count } = settled(size, body, action, lineCount, t);
          for (let s = 0; s < count; s++) {
            const i = s * STRIDE;
            for (let q = 0; q < STRIDE; q++) expect(Number.isFinite(points[i + q])).toBe(true);
            expect(Math.hypot(points[i], points[i + 1], points[i + 2])).toBeLessThan(2);
            expect(points[i + 3]).toBeGreaterThanOrEqual(0);
            expect(points[i + 3]).toBeLessThanOrEqual(1);
          }
        }
      }
    }
  });

  it("draws a sized, self-contained still in currentColor that stays in the box", () => {
    for (const action of ACTIONS) {
      const svg = still(action, { size: 28, body });
      expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"')).toBe(true);
      expect(svg.endsWith("</svg>")).toBe(true);
      expect(svg).toMatch(/currentColor/);
      expect(svg).not.toMatch(/NaN|undefined|Infinity/);
      for (const [, n] of svg.matchAll(/(?:cx|cy)="([\d.-]+)"/g)) {
        expect(Number(n)).toBeGreaterThan(-2);
        expect(Number(n)).toBeLessThan(30);
      }
    }
  });

  it("gives the same still for the same inputs, so server and client agree", () => {
    expect(still(thinking, { size: 28, body })).toBe(still(thinking, { size: 28, body }));
    expect(still(thinking, { size: 28, body, time: 2 })).not.toBe(still(thinking, { size: 28, body, time: 3 }));
  });

  it("draws less when it has fewer lines", () => {
    const few = still(planning, { size: 64, body, lines: 2, fluid: 0 });
    const many = still(planning, { size: 64, body, fluid: 0 });
    if (body.free) expect(few).not.toBe(many);
    else expect(few.length).toBeLessThan(many.length);
  });

  it("morphs from the previous action to the current one", () => {
    const at = (elapsed: number) => {
      const state = createState(64, body, thinking, undefined, 0);
      state.previous = resting;
      state.level = 0.5;
      computeFrame(state, 2, elapsed);
      return [...state.points];
    };
    expect(at(0)).toEqual([...settled(64, body, resting).points]);
    expect(at(MORPH_TOTAL)).toEqual([...settled(64, body, thinking).points]);
    expect(at(MORPH_TOTAL / 2)).not.toEqual(at(MORPH_TOTAL));
  });
});

describe("ring actions", () => {
  it("keep their wave twins' names, so meaning colours and labels still apply", () => {
    expect(RING.map((a) => a.name)).toEqual([listening.name, speaking.name, thinking.name]);
  });

  it.each(RING.map((a) => [a.name, a] as const))("%s stays finite and in the box at full fluid, quiet or loud", (_, action) => {
    for (const body of BODIES) {
      for (const level of [0, 1]) {
        for (const t of [0.7, 9.3]) {
          const state = createState(132, body, action, undefined, 1);
          state.level = level;
          computeFrame(state, t, Infinity);
          for (let s = 0; s < state.count; s++) {
            const i = s * STRIDE;
            for (let q = 0; q < STRIDE; q++) expect(Number.isFinite(state.points[i + q])).toBe(true);
            expect(Math.hypot(state.points[i], state.points[i + 1], state.points[i + 2])).toBeLessThan(2);
            expect(state.points[i + 3]).toBeGreaterThanOrEqual(0);
            expect(state.points[i + 3]).toBeLessThanOrEqual(1);
          }
        }
      }
    }
  });

  it("closes each loop: a line's first and last dots meet", () => {
    for (const action of RING) {
      const { points, count, lines: lineCount } = settled(64, lines, action, 4);
      const per = count / lineCount;
      for (let line = 0; line < lineCount; line++) {
        const first = line * per * STRIDE;
        const last = (line * per + per - 1) * STRIDE;
        for (let q = 0; q < 3; q++) expect(points[first + q]).toBeCloseTo(points[last + q], 5);
      }
    }
  });

  it("spreads the loops further apart as the level rises", () => {
    const spread = (level: number) => {
      const state = createState(64, lines, ring.speaking, 4, 0);
      state.level = level;
      computeFrame(state, 2, Infinity);
      return Math.max(...state.points.filter((_, i) => i % STRIDE === 2).map(Math.abs));
    };
    expect(spread(1)).toBeGreaterThan(spread(0) * 1.5);
  });

  it("sends a bright head round each loop while thinking", () => {
    const { points, count } = settled(64, lines, ring.thinking, 3);
    const hot = points.filter((_, i) => i % STRIDE === 4 && points[i] > 0.5).length;
    expect(hot).toBeGreaterThan(0);
    expect(hot).toBeLessThan(count / 3);
  });
});

describe("computeFrame", () => {
  it("starts an interrupted morph from the snapshot", () => {
    const state = createState(20, sphere, done, undefined, 0);
    state.previous = thinking;
    state.snapshot = new Float32Array(state.points.length).fill(0.25);
    computeFrame(state, 2, 0);
    expect(state.points[0]).toBeCloseTo(0.25, 6);
    expect(state.points[1]).toBeCloseTo(0.25, 6);
  });

  it("uses the free form of an action only for a free body", () => {
    const free = settled(20, sphere, resting);
    const lined = settled(20, lines, resting);
    // The sphere's dots are unmarked at rest; the line bodies mark their signature line.
    const hot = (points: Float32Array) => points.filter((_, i) => i % STRIDE === 4 && points[i] > 0.5).length;
    expect(hot(free.points)).toBe(0);
    expect(hot(lined.points)).toBe(bandFor(20).along);
  });

  it("bends the body more as fluid rises", () => {
    const exact = createState(64, sphere, resting, undefined, 0);
    const soft = createState(64, sphere, resting, undefined, 1);
    computeFrame(exact, 2, Infinity);
    computeFrame(soft, 2, Infinity);
    expect([...exact.points]).not.toEqual([...soft.points]);
  });
});

describe("still", () => {
  it("draws one circle per dot of the sphere", () => {
    expect([...still(resting, { size: 20 }).matchAll(/<circle /g)].length).toBe(bandFor(20).dots);
  });

  it("draws the lines body as stroked paths with no fill", () => {
    const svg = still(resting, { size: 20, body: lines });
    expect(svg).toContain('<g fill="none" stroke="currentColor"');
    expect(svg).toMatch(/<path d="M[\d.-]+ [\d.-]+L/);
    expect(svg).not.toContain("<circle");
  });

  it("stays small enough to inline at 20 px, for every body", () => {
    for (const body of BODIES) expect(still(resting, { size: 20, body }).length).toBeLessThan(6144);
  });
});

describe("createAgent", () => {
  const fakeCanvas = (withContext: boolean) => {
    const calls: string[] = [];
    const ctx = new Proxy({}, { get: (_, key) => (typeof key === "string" ? (...args: unknown[]) => void calls.push(`${key}:${args.length}`) : undefined), set: () => true });
    const canvas = { width: 0, height: 0, style: {} as Record<string, string>, getContext: () => (withContext ? ctx : null) };
    return { canvas: canvas as unknown as HTMLCanvasElement, calls };
  };
  const withDom = (run: () => void) => {
    const g = globalThis as Record<string, unknown>;
    const before = g.getComputedStyle;
    g.getComputedStyle = () => ({ color: "rgb(10, 10, 10)", getPropertyValue: () => "" });
    try {
      run();
    } finally {
      g.getComputedStyle = before;
    }
  };

  it("sizes the canvas and draws a first frame without a frame loop", () => {
    withDom(() => {
      const { canvas, calls } = fakeCanvas(true);
      const agent = createAgent(canvas, { size: 20 });
      expect(canvas.style.width).toBe("20px");
      expect(canvas.width).toBe(20);
      expect(calls.some((c) => c.startsWith("arc"))).toBe(true);
      agent.destroy();
    });
  });

  it("strokes segments for the lines body and fills dots for the others", () => {
    withDom(() => {
      const lined = fakeCanvas(true);
      createAgent(lined.canvas, { size: 64, body: lines }).destroy();
      expect(lined.calls.some((c) => c.startsWith("lineTo"))).toBe(true);
      expect(lined.calls.some((c) => c.startsWith("arc"))).toBe(false);
      const dotted = fakeCanvas(true);
      createAgent(dotted.canvas, { size: 64, body: dottedLines, lines: 4 }).destroy();
      expect(dotted.calls.some((c) => c.startsWith("arc"))).toBe(true);
    });
  });

  it("morphs between known actions and ignores unknown ones", () => {
    withDom(() => {
      const { canvas } = fakeCanvas(true);
      const agent = createAgent(canvas, { size: 20, actions: [thinking, done] });
      expect(agent.action).toBe("resting");
      expect(agent.set("thinking").action).toBe("thinking");
      expect(agent.set("nope").action).toBe("thinking");
      agent.destroy();
    });
  });

  it("starts in the requested action when it was given", () => {
    withDom(() => {
      const { canvas } = fakeCanvas(true);
      const agent = createAgent(canvas, { actions: [writing], action: "writing" });
      expect(agent.action).toBe("writing");
      agent.destroy();
    });
  });

  it("survives a canvas with no 2D context and stops responding once destroyed", () => {
    withDom(() => {
      const { canvas } = fakeCanvas(false);
      const agent = createAgent(canvas, { actions: [thinking] });
      agent.set("thinking").level(0.8).fluid(0.2).refresh();
      agent.destroy();
      expect(agent.set("resting").action).toBe("thinking");
    });
  });
});

describe("writing", () => {
  const alphas = (size: number, t: number, body: Body = sphere) => {
    const { points, count } = settled(size, body, writing, undefined, t);
    return Array.from({ length: count }, (_, s) => points[s * STRIDE + 3]);
  };

  it("keeps every row on screen from the first moment, at 20 px", () => {
    // Before the pen has written anything, the rows are still there, faint.
    const start = alphas(20, 0.01);
    expect(start.filter((a) => a >= 0.04).length).toBe(start.length);
    expect(Math.max(...start)).toBeLessThan(0.5);
  });

  it("turns rows to full ink as the pen passes", () => {
    const early = alphas(20, 0.6).filter((a) => a > 0.9).length;
    const late = alphas(20, 2.6).filter((a) => a > 0.9).length;
    expect(early).toBeGreaterThan(0);
    expect(late).toBeGreaterThan(early * 2);
  });

  it("marks a pen on exactly one row", () => {
    const { points, count, lines: lineCount } = settled(64, lines, writing, undefined, 1.5);
    const per = count / lineCount;
    const rowsWithPen = new Set<number>();
    for (let s = 0; s < count; s++) if (points[s * STRIDE + 4] > 0.5) rowsWithPen.add(Math.floor(s / per) % 5);
    expect(rowsWithPen.size).toBe(1);
  });
});
