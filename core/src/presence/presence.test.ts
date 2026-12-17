import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { grow, pointIn } from "./grow.ts";
import { createTraveller } from "./traveller.ts";

const g = globalThis as Record<string, unknown>;
let queue: Array<(now: number) => void> = [];
let now = 0;

/** Run animation frames 16 ms apart until none are queued, or `max` have run. */
const run = (max = 600): number => {
  let n = 0;
  while (queue.length > 0 && n < max) {
    const next = queue;
    queue = [];
    now += 16;
    for (const fn of next) fn(now);
    n++;
  }
  return n;
};
const fakeElement = (size = 40) => ({ offsetWidth: size, offsetHeight: size, style: {} as Record<string, string> }) as unknown as HTMLElement;
const centre = (el: HTMLElement): [number, number] => {
  const [x, y] = el.style.translate.split(" ").map((v) => parseFloat(v));
  return [x + 20, y + 20];
};

beforeEach(() => {
  queue = [];
  now = 0;
  g.requestAnimationFrame = (fn: (now: number) => void) => queue.push(fn);
  g.cancelAnimationFrame = () => {
    queue = [];
  };
  vi.spyOn(performance, "now").mockImplementation(() => now);
  g.matchMedia = () => ({ matches: false });
});
afterEach(() => {
  vi.restoreAllMocks();
  delete g.requestAnimationFrame;
  delete g.cancelAnimationFrame;
  delete g.matchMedia;
});

describe("createTraveller", () => {
  it("jumps the element's centre to a point", () => {
    const el = fakeElement();
    const t = createTraveller(el);
    t.jump(100, 60);
    expect(el.style.translate).toBe("80.0px 40.0px");
    expect(t.position).toEqual({ x: 100, y: 60 });
    expect(t.moving).toBe(false);
  });

  it("travels to a point on a spring and resolves on arrival", async () => {
    const el = fakeElement();
    const t = createTraveller(el);
    t.jump(0, 0);
    let arrived = false;
    const done = t.to(200, 100).then(() => (arrived = true));
    expect(t.moving).toBe(true);
    queue.shift()?.((now += 16));
    expect(centre(el)[0]).toBeGreaterThan(0);
    expect(centre(el)[0]).toBeLessThan(200);
    expect(arrived).toBe(false);
    run();
    await done;
    expect(centre(el)).toEqual([200, 100]);
    expect(t.moving).toBe(false);
    expect(queue).toHaveLength(0);
  });

  it("follows a moving target and arrives only once it has stopped", async () => {
    const el = fakeElement();
    const t = createTraveller(el);
    t.jump(0, 0);
    let frames = 0;
    const target = () => ({ x: Math.min(300, 100 + frames++ * 5), y: 50 });
    let arrived = false;
    const done = t.follow(target).then(() => (arrived = true));
    for (let i = 0; i < 20; i++) queue.shift()?.((now += 16));
    expect(arrived).toBe(false);
    run();
    await done;
    expect(centre(el)).toEqual([300, 50]);
  });

  it("gives up a follow when its target is gone", async () => {
    const el = fakeElement();
    const t = createTraveller(el);
    t.jump(0, 0);
    let asked = 0;
    const done = t.follow(() => (asked++ < 3 ? { x: 100, y: 0 } : null));
    run();
    await done;
    expect(t.moving).toBe(false);
    expect(centre(el)[0]).toBeLessThan(100);
  });

  it("lets a new move take over from where the element is", async () => {
    const el = fakeElement();
    const t = createTraveller(el);
    t.jump(0, 0);
    let firstReleased = false;
    const first = t.to(400, 0).then(() => (firstReleased = true));
    for (let i = 0; i < 6; i++) queue.shift()?.((now += 16));
    const mid = centre(el)[0];
    expect(mid).toBeGreaterThan(0);
    const second = t.to(0, 200);
    await first;
    expect(firstReleased).toBe(true);
    run();
    await second;
    expect(centre(el)).toEqual([0, 200]);
  });

  it("reports every frame it moves", () => {
    const seen: number[] = [];
    const t = createTraveller(fakeElement(), { onFrame: (x) => seen.push(x) });
    t.jump(0, 0);
    void t.to(50, 0);
    run();
    expect(seen.length).toBeGreaterThan(3);
    expect(seen[seen.length - 1]).toBe(50);
  });

  it("jumps instead of travelling under reduced motion", async () => {
    g.matchMedia = () => ({ matches: true });
    const el = fakeElement();
    const t = createTraveller(el);
    await t.to(120, 80);
    expect(centre(el)).toEqual([120, 80]);
    await t.follow(() => ({ x: 10, y: 10 }));
    expect(centre(el)).toEqual([10, 10]);
    expect(queue).toHaveLength(0);
  });

  it("stops where it is", () => {
    const el = fakeElement();
    const t = createTraveller(el);
    t.jump(0, 0);
    void t.to(300, 0);
    for (let i = 0; i < 5; i++) queue.shift()?.((now += 16));
    t.stop();
    expect(t.moving).toBe(false);
    expect(queue).toHaveLength(0);
    expect(centre(el)[0]).toBeLessThan(300);
  });
});

describe("grow", () => {
  const panel = (animate?: unknown) => ({ offsetWidth: 300, offsetHeight: 200, animate }) as unknown as HTMLElement;

  it("reveals as a circle from the origin that reaches the furthest corner", async () => {
    const animate = vi.fn(() => ({ finished: Promise.resolve() }));
    await grow(panel(animate), { x: 0, y: 0 }, { from: 14 });
    const [frames, timing] = animate.mock.calls[0] as unknown as [Array<{ clipPath: string }>, { duration: number; easing: string }];
    expect(frames[0].clipPath).toBe("circle(14px at 0.0px 0.0px)");
    expect(frames[1].clipPath).toBe(`circle(${Math.hypot(300, 200).toFixed(1)}px at 0.0px 0.0px)`);
    expect(timing.easing.startsWith("linear(")).toBe(true);
    expect(timing.duration).toBeGreaterThan(300);
  });

  it("accepts an origin outside the element", async () => {
    const animate = vi.fn(() => ({ finished: Promise.resolve() }));
    await grow(panel(animate), { x: -50, y: 100 });
    const [frames] = animate.mock.calls[0] as unknown as [Array<{ clipPath: string }>];
    expect(frames[1].clipPath).toBe(`circle(${Math.hypot(350, 100).toFixed(1)}px at -50.0px 100.0px)`);
  });

  it("resolves at once with reduced motion or no Web Animations", async () => {
    await grow(panel(undefined), { x: 0, y: 0 });
    g.matchMedia = () => ({ matches: true });
    const animate = vi.fn();
    await grow(panel(animate), { x: 0, y: 0 });
    expect(animate).not.toHaveBeenCalled();
  });

  it("falls back to the curve where linear() easings are rejected", async () => {
    const animate = vi.fn((_frames: unknown, timing: { easing: string }) => {
      if (timing.easing.startsWith("linear(")) throw new TypeError("invalid easing");
      return { finished: Promise.resolve() };
    });
    await grow(panel(animate), { x: 0, y: 0 });
    expect(animate).toHaveBeenCalledTimes(2);
    expect(animate.mock.calls[1][1].easing.startsWith("cubic-bezier(")).toBe(true);
  });

  it("still resolves when the animation is cancelled", async () => {
    await expect(grow(panel(() => ({ finished: Promise.reject(new Error("cancelled")) })), { x: 1, y: 1 })).resolves.toBeUndefined();
  });

  it("pointIn converts a viewport point to the element's box", () => {
    const el = { getBoundingClientRect: () => ({ left: 100, top: 40 }) } as unknown as Element;
    expect(pointIn(el, { x: 130, y: 100 })).toEqual({ x: 30, y: 60 });
  });
});
