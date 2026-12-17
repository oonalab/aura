import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { announce, label } from "../announce/index.ts";
import { MARKS, MEANING, gradient, meaning } from "./index.ts";

const g = globalThis as Record<string, unknown>;
let now = 0;
let vars: Record<string, string> = {};

const context = () => {
  const fills: Array<{ fill: unknown; alpha: number; mode: string }> = [];
  const stops: Array<[number, string]> = [];
  const ctx = {
    canvas: {},
    globalCompositeOperation: "source-over",
    globalAlpha: 1,
    fillStyle: "" as unknown,
    createLinearGradient: vi.fn(() => ({ addColorStop: (at: number, colour: string) => { if (colour === "bad") throw new Error("bad colour"); stops.push([at, colour]); } })),
    fillRect: vi.fn(() => fills.push({ fill: ctx.fillStyle, alpha: ctx.globalAlpha, mode: ctx.globalCompositeOperation })),
  };
  return { ctx: ctx as unknown as CanvasRenderingContext2D, raw: ctx, fills, stops };
};

beforeEach(() => {
  now = 0;
  vars = {};
  g.getComputedStyle = () => ({ getPropertyValue: (name: string) => vars[name] ?? "" });
  vi.spyOn(performance, "now").mockImplementation(() => now);
});
afterEach(() => {
  vi.restoreAllMocks();
  delete g.getComputedStyle;
  delete g.document;
});

describe("gradient", () => {
  it("colours only where there is ink, and puts the canvas back as it found it", () => {
    const { ctx, raw, fills, stops } = context();
    gradient()(ctx, 64, "resting");
    expect(fills).toEqual([{ fill: expect.anything(), alpha: 1, mode: "source-atop" }]);
    expect(raw.globalCompositeOperation).toBe("source-over");
    expect(stops.map(([at]) => at)).toEqual([0, 1 / 3, 2 / 3, 1]);
    expect(stops[0][1]).toBe(MARKS.cyan);
  });

  it("prefers Aura's variables, then the chart colours, and survives a bad one", () => {
    vars = { "--aura-c1": "red", "--chart-2": "green", "--chart-3": "bad" };
    const { ctx, stops } = context();
    gradient()(ctx, 64, "resting");
    expect(stops.map(([, colour]) => colour)).toEqual(["red", "green", MARKS.violet, MARKS.magenta]);
  });

  it("builds the gradient once, then looks again every forty frames", () => {
    const { ctx, raw } = context();
    const paint = gradient();
    for (let i = 0; i < 40; i++) paint(ctx, 64, "resting");
    expect(raw.createLinearGradient).toHaveBeenCalledTimes(1);
    paint(ctx, 64, "resting");
    paint(ctx, 64, "resting");
    expect(raw.createLinearGradient).toHaveBeenCalledTimes(2);
  });
});

describe("meaning", () => {
  it("leaves an action without a light in ink", () => {
    const { ctx, fills } = context();
    meaning()(ctx, 64, "resting");
    expect(fills).toEqual([]);
  });

  it("takes the light's colour from the page, else the mark step", () => {
    const { ctx, fills } = context();
    meaning()(ctx, 64, "thinking");
    expect(fills.at(-1)).toMatchObject({ fill: MARKS.violet, alpha: 1 });
    vars = { "--aura-mint-mark": "lime" };
    const next = context();
    meaning()(next.ctx, 64, "done");
    expect(next.fills.at(-1)?.fill).toBe("lime");
  });

  it("cross-fades from one action's colour to the next", () => {
    const { ctx, fills } = context();
    const paint = meaning();
    paint(ctx, 64, "thinking");
    now = 360;
    fills.length = 0;
    paint(ctx, 64, "done");
    now = 720;
    fills.length = 0;
    paint(ctx, 64, "done");
    expect(fills).toEqual([
      { fill: MARKS.violet, alpha: 1, mode: "source-atop" },
      { fill: MARKS.mint, alpha: 0.5, mode: "source-atop" },
    ]);
    now = 1500;
    fills.length = 0;
    paint(ctx, 64, "done");
    expect(fills).toEqual([{ fill: MARKS.mint, alpha: 1, mode: "source-atop" }]);
  });

  it("fades back to ink when the next action has no light", () => {
    const { ctx, fills } = context();
    const paint = meaning();
    paint(ctx, 64, "thinking");
    paint(ctx, 64, "resting");
    now = 180;
    fills.length = 0;
    paint(ctx, 64, "resting");
    expect(fills).toEqual([{ fill: MARKS.violet, alpha: 0.75, mode: "source-atop" }]);
  });

  it("accepts its own map, and every built-in meaning names a real light", () => {
    const { ctx, fills } = context();
    meaning({ shipping: "mint" })(ctx, 64, "shipping");
    expect(fills.at(-1)?.fill).toBe(MARKS.mint);
    for (const light of Object.values(MEANING)) expect(MARKS[light]).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe("announce", () => {
  it("labels an action in words", () => {
    expect(label("thinking")).toBe("Aura is thinking");
    expect(label("done", "Orbi")).toBe("Orbi is done");
  });

  it("creates one polite region and reuses it", () => {
    vi.useFakeTimers();
    const made: Array<Record<string, unknown>> = [];
    g.document = {
      getElementById: (id: string) => made.find((el) => el.id === id) ?? null,
      createElement: () => ({ id: "", textContent: "", style: {}, attrs: {} as Record<string, string>, setAttribute(k: string, v: string) { (this.attrs as Record<string, string>)[k] = v; } }),
      body: { append: (el: Record<string, unknown>) => made.push(el) },
    };
    announce("Sorted five posts");
    announce("Sorted five posts");
    expect(made).toHaveLength(1);
    expect(made[0].attrs).toEqual({ role: "status", "aria-live": "polite" });
    expect(made[0].textContent).toBe("");
    vi.advanceTimersByTime(60);
    expect(made[0].textContent).toBe("Sorted five posts");
    vi.useRealTimers();
  });

  it("does nothing without a DOM", () => {
    expect(() => announce("x")).not.toThrow();
  });
});
