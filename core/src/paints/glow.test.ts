import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { glow } from "./glow.ts";
import { MARKS, WARM } from "./lights.ts";

const g = globalThis as Record<string, unknown>;
let vars: Record<string, string> = {};

const fakeCanvas = (extra: Record<string, unknown> = {}) => {
  const draws: unknown[] = [];
  const mirror = { clearRect: vi.fn(), drawImage: vi.fn((source: unknown) => draws.push(source)) };
  return { canvas: { width: 0, height: 0, localName: "canvas", getContext: () => mirror, ...extra }, mirror, draws };
};

const context = (canvas: Record<string, unknown> = { width: 128, height: 128 }) => {
  const stops: Array<[number, string]> = [];
  const ops: Array<{ op: string; mode: string; alpha: number }> = [];
  const gradient = () => ({ addColorStop: (at: number, colour: string) => { if (colour === "bad") throw new Error("bad colour"); stops.push([at, colour]); } });
  const ctx = {
    canvas,
    globalCompositeOperation: "source-over",
    globalAlpha: 1,
    fillStyle: "" as unknown,
    createConicGradient: vi.fn(gradient),
    createLinearGradient: vi.fn(gradient),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    scale: vi.fn(),
    fillRect: vi.fn(() => ops.push({ op: "fill", mode: ctx.globalCompositeOperation, alpha: ctx.globalAlpha })),
    drawImage: vi.fn(() => ops.push({ op: "draw", mode: ctx.globalCompositeOperation, alpha: ctx.globalAlpha })),
  };
  return { ctx: ctx as unknown as CanvasRenderingContext2D, raw: ctx, stops, ops };
};

beforeEach(() => {
  vars = {};
  g.getComputedStyle = () => ({ getPropertyValue: (name: string) => vars[name] ?? "" });
});
afterEach(() => {
  vi.restoreAllMocks();
  delete g.getComputedStyle;
});

describe("glow", () => {
  it("colours the ink, lifts dense ink, and puts the canvas back as it found it", () => {
    const { ctx, raw, ops } = context();
    glow()(ctx, 64, "speaking");
    expect(ops).toEqual([
      { op: "fill", mode: "source-atop", alpha: 1 },
      { op: "draw", mode: "lighter", alpha: 0.5 },
    ]);
    expect(raw.drawImage).toHaveBeenCalledWith(raw.canvas, 0, 0, 64, 64);
    expect(raw.globalAlpha).toBe(1);
    expect(raw.globalCompositeOperation).toBe("source-over");
    expect(raw.save).toHaveBeenCalledTimes(raw.restore.mock.calls.length);
  });

  it("runs the spectrum round the body from warm at the top and back again", () => {
    const { ctx, raw, stops } = context();
    glow()(ctx, 64, "resting");
    expect(raw.createConicGradient).toHaveBeenCalledWith(-Math.PI / 2, 0, 0);
    expect(stops.map(([at]) => at)).toEqual([0, 1, 2, 3, 4, 5, 6, 7].map((i) => i / 7));
    expect(stops.map(([, colour]) => colour)).toEqual([WARM, MARKS.magenta, MARKS.violet, MARKS.blue, MARKS.cyan, MARKS.violet, MARKS.magenta, WARM]);
  });

  it("prefers Aura's numbered colours, then the named lights, and survives a bad one", () => {
    vars = { "--aura-c1": "red", "--aura-magenta": "pink", "--aura-c3": "bad" };
    const { ctx, stops } = context();
    glow()(ctx, 64, "resting");
    expect(stops.slice(0, 3).map(([, colour]) => colour)).toEqual(["red", "pink", MARKS.violet]);
  });

  it("falls back to a linear gradient where conic ones are missing", () => {
    const { ctx, raw } = context();
    delete (raw as Partial<typeof raw>).createConicGradient;
    glow()(ctx, 64, "resting");
    expect(raw.createLinearGradient).toHaveBeenCalledTimes(1);
  });

  it("builds the gradient once, then looks again every forty frames", () => {
    const { ctx, raw } = context();
    const paint = glow();
    for (let i = 0; i < 40; i++) paint(ctx, 64, "resting");
    expect(raw.createConicGradient).toHaveBeenCalledTimes(1);
    paint(ctx, 64, "resting");
    expect(raw.createConicGradient).toHaveBeenCalledTimes(2);
  });

  it("copies the finished frame into a bloom canvas it is given, sized to match", () => {
    const bloom = fakeCanvas();
    const { ctx, raw } = context();
    glow({ bloom: bloom.canvas as unknown as HTMLCanvasElement })(ctx, 64, "resting");
    expect(bloom.canvas).toMatchObject({ width: 128, height: 128 });
    expect(bloom.mirror.clearRect).toHaveBeenCalledWith(0, 0, 128, 128);
    expect(bloom.draws).toEqual([raw.canvas]);
  });

  it("finds the bloom layer just before the agent's canvas, and only that one", () => {
    const marked = fakeCanvas({ classList: { contains: (name: string) => name === "aura-agent-bloom" } });
    const { ctx } = context({ width: 40, height: 40, previousElementSibling: marked.canvas });
    glow()(ctx, 20, "resting");
    expect(marked.draws).toHaveLength(1);
    const plain = fakeCanvas({ classList: { contains: () => false } });
    const other = context({ width: 40, height: 40, previousElementSibling: plain.canvas });
    glow()(other.ctx, 20, "resting");
    expect(plain.draws).toHaveLength(0);
  });
});
