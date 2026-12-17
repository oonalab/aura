import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { light } from "./light.ts";
import { morph } from "./morph.ts";

const g = globalThis as Record<string, unknown>;
let frames: Array<() => void> = [];

beforeEach(() => {
  frames = [];
  g.requestAnimationFrame = (fn: () => void) => frames.push(fn);
  g.cancelAnimationFrame = () => (frames = []);
});
afterEach(() => {
  delete g.requestAnimationFrame;
  delete g.cancelAnimationFrame;
});

const root = () => {
  const handlers = new Map<string, (e: Event) => void>();
  return {
    handlers,
    addEventListener: vi.fn((type: string, fn: (e: Event) => void, _options?: unknown) => handlers.set(type, fn)),
    removeEventListener: vi.fn((type: string) => handlers.delete(type)),
  };
};
const lit = () => {
  const vars: Record<string, string> = {};
  return { vars, getBoundingClientRect: () => ({ left: 100, top: 40 }), style: { setProperty: (k: string, v: string) => (vars[k] = v) } };
};

describe("light", () => {
  it("writes the pointer's place inside the nearest marked element, once a frame", () => {
    const r = root();
    const el = lit();
    const closest = vi.fn(() => el);
    light(r as never);
    const move = r.handlers.get("pointermove")!;
    move({ target: { closest }, clientX: 130, clientY: 52 } as never);
    move({ target: { closest }, clientX: 160, clientY: 70 } as never);
    expect(frames).toHaveLength(1);
    frames[0]();
    expect(closest).toHaveBeenCalledWith(".aura-light");
    expect(el.vars).toEqual({ "--aura-mx": "60px", "--aura-my": "30px" });
  });

  it("does nothing off a marked element, and takes a selector", () => {
    const r = root();
    const closest = vi.fn(() => null);
    light(r as never, { selector: "[data-lit]" });
    r.handlers.get("pointermove")!({ target: { closest }, clientX: 1, clientY: 1 } as never);
    expect(() => frames[0]()).not.toThrow();
    expect(closest).toHaveBeenCalledWith("[data-lit]");
  });

  it("listens passively and stops when asked", () => {
    const r = root();
    const stop = light(r as never);
    expect(r.addEventListener.mock.calls[0][2]).toEqual({ passive: true });
    stop();
    expect(r.handlers.size).toBe(0);
  });
});

describe("morph", () => {
  const face = (of: string, w: number, h: number) => ({ dataset: { morph: of }, offsetWidth: w, offsetHeight: h, inert: false });
  const surface = (state?: string) => {
    const a = face("a", 96, 48);
    const b = face("b", 220, 180);
    const other = { dataset: {}, offsetWidth: 5, offsetHeight: 5, inert: false };
    const el = { dataset: { state } as Record<string, string | undefined>, style: {} as Record<string, string>, children: [a, other, b] };
    return { el, a, b, other };
  };

  it("sizes the surface to the showing face and makes the other inert", () => {
    const { el, a, b, other } = surface();
    const m = morph(el as never);
    expect(m.face).toBe("a");
    expect(el.style).toEqual({ width: "96px", height: "48px" });
    expect([a.inert, b.inert, other.inert]).toEqual([false, true, false]);
    m.to("b");
    expect(el.dataset.state).toBe("b");
    expect(el.style).toEqual({ width: "220px", height: "180px" });
    expect([a.inert, b.inert]).toEqual([true, false]);
  });

  it("starts from data-state, toggles, and re-measures", () => {
    const { el, b } = surface("b");
    const m = morph(el as never);
    expect(m.face).toBe("b");
    b.offsetHeight = 240;
    m.refresh();
    expect(el.style.height).toBe("240px");
    m.toggle();
    expect(m.face).toBe("a");
    expect(el.style.width).toBe("96px");
  });
});
