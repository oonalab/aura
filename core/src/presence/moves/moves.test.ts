import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bite, dock } from "./dock.ts";
import { handOff } from "./hand-off.ts";
import { retreat } from "./retreat.ts";
import { spawn } from "./spawn.ts";
import { caretPoint, write } from "./write.ts";

const g = globalThis as Record<string, unknown>;
const done = () => ({ finished: Promise.resolve({ cancel: vi.fn() }) });

beforeEach(() => {
  vi.useFakeTimers();
  g.getComputedStyle = () => ({ borderTopLeftRadius: "12px" });
});
afterEach(() => {
  vi.useRealTimers();
  delete g.matchMedia;
  delete g.getComputedStyle;
});
const reduce = () => (g.matchMedia = () => ({ matches: true }));

describe("bite and dock", () => {
  const card = (animate?: unknown) => ({ offsetWidth: 300, offsetHeight: 200, style: {} as Record<string, string>, animate }) as unknown as HTMLElement;
  const shape = (path: string) => path.replace(/-?\d+(\.\d+)?/g, "n");

  it("keeps the same commands for every option, so results interpolate", () => {
    const flat = bite(card());
    expect(flat.startsWith('path("M 12.0 0')).toBe(true);
    for (const side of ["top", "right", "bottom", "left"] as const) expect(shape(bite(card(), { side, at: 0.2, depth: 26 }))).toBe(shape(flat));
  });

  it("bends the chosen edge inward by the depth", () => {
    expect(bite(card(), { side: "right", at: 0.5, depth: 26 })).toContain("274.0 100.0");
    expect(bite(card(), { side: "left", at: 0.5, depth: 26 })).toContain("26.0 100.0");
  });

  it("keeps the bend clear of the corners", () => {
    expect(bite(card(), { side: "top", at: 0, depth: 20 })).toContain(" 50.0 20.0");
  });

  it("docks on a spring and undocks back to no clip", async () => {
    const animate = vi.fn(done);
    const el = card(animate);
    const undock = dock(el, { side: "right", at: 0.4, size: 40, gap: 6 });
    expect(el.style.clipPath).toContain("274.0 80.0");
    expect(animate).toHaveBeenCalledTimes(1);
    await undock();
    expect(animate).toHaveBeenCalledTimes(2);
    expect(el.style.clipPath).toBe("");
    await undock();
    expect(animate).toHaveBeenCalledTimes(2);
  });

  it("bends without animating under reduced motion", async () => {
    reduce();
    const animate = vi.fn(done);
    const el = card(animate);
    await dock(el)();
    expect(animate).not.toHaveBeenCalled();
    expect(el.style.clipPath).toBe("");
  });
});

describe("retreat", () => {
  const panel = (animate?: unknown) => ({ offsetWidth: 300, offsetHeight: 200, hidden: false, animate }) as unknown as HTMLElement;

  it("closes onto the origin, then hides", async () => {
    const animate = vi.fn(done);
    const el = panel(animate);
    await retreat(el, { x: 0, y: 0 });
    const [frames, timing] = animate.mock.calls[0] as unknown as [Array<{ clipPath: string; opacity: number }>, { duration: number }];
    expect(frames[0].clipPath).toBe(`circle(${Math.hypot(300, 200).toFixed(1)}px at 0.0px 0.0px)`);
    expect(frames[1]).toEqual({ clipPath: "circle(4px at 0.0px 0.0px)", opacity: 0 });
    expect(timing.duration).toBe(360);
    expect(el.hidden).toBe(true);
  });

  it("can leave the element showing, and hides at once without animation", async () => {
    const kept = panel(vi.fn(done));
    await retreat(kept, { x: 1, y: 1 }, { hide: false });
    expect(kept.hidden).toBe(false);
    const plain = panel(undefined);
    await retreat(plain, { x: 1, y: 1 });
    expect(plain.hidden).toBe(true);
  });
});

describe("write", () => {
  const target = () => {
    const node = { data: "", nodeType: 3, lastChild: null as unknown, get length() { return this.data.length; } };
    const range = { setStart: vi.fn(), setEnd: vi.fn(), getClientRects: () => [{ right: 10 + node.data.length, top: 20, height: 16 }] };
    const el = { lastChild: null as unknown, ownerDocument: { createTextNode: () => node, createRange: () => range }, append: vi.fn(() => (el.lastChild = node)), getBoundingClientRect: () => ({ left: 5, top: 0, height: 10 }) };
    return { el: el as unknown as Element, node, range };
  };

  it("writes two characters a step and reports the caret", async () => {
    const { el, node, range } = target();
    const onStep = vi.fn();
    const result = write(el, "hello", { speed: 100, onStep });
    expect(node.data).toBe("he");
    expect(range.setStart).toHaveBeenLastCalledWith(node, 1);
    expect(onStep).toHaveBeenLastCalledWith({ x: 12, y: 28 });
    await vi.advanceTimersByTimeAsync(20);
    expect(node.data).toBe("hell");
    await vi.advanceTimersByTimeAsync(60);
    expect(await result).toBe("hello");
  });

  it("stops mid-word when aborted and keeps what it wrote", async () => {
    const { el } = target();
    const controller = new AbortController();
    const result = write(el, "a long sentence", { signal: controller.signal });
    controller.abort();
    await vi.advanceTimersByTimeAsync(100);
    expect(await result).toBe("a ");
  });

  it("writes everything at once under reduced motion", async () => {
    reduce();
    const { el, node } = target();
    expect(await write(el, "whole")).toBe("whole");
    expect(node.data).toBe("whole");
  });

  it("caretPoint gives the start of the box when there is no text", () => {
    const el = { lastChild: null, getBoundingClientRect: () => ({ left: 40, top: 10, height: 20 }) };
    expect(caretPoint(el as unknown as Element)).toEqual({ x: 40, y: 20 });
  });
});

describe("spawn", () => {
  const item = (top: number, animate: unknown = vi.fn(done)) => ({ dataset: {} as Record<string, string>, animate, getBoundingClientRect: () => ({ left: 100, top, width: 200, height: 40 }) }) as unknown as HTMLElement;

  it("sends outlines out of the origin, then fills in order", async () => {
    const items = [item(100), item(150)];
    const fill = vi.fn();
    const result = spawn(items, { x: 50, y: 50 }, { fill });
    expect(items[0].dataset.auraGhost).toBe("");
    const [frames, timing] = (items[1].animate as ReturnType<typeof vi.fn>).mock.calls[0] as [Array<{ transform: string }>, { delay: number }];
    expect(frames[0].transform).toBe("translate(-150.0px, -120.0px) scale(.3)");
    expect(timing.delay).toBe(90);
    expect(fill).not.toHaveBeenCalled();
    await vi.runAllTimersAsync();
    await result;
    expect(fill.mock.calls.map((call) => call[1])).toEqual([0, 1]);
    expect(items[1].dataset).toEqual({ auraFilled: "" });
  });

  it("stops filling when aborted", async () => {
    const items = [item(100), item(150)];
    const controller = new AbortController();
    const fill = vi.fn(() => controller.abort());
    const result = spawn(items, { x: 0, y: 0 }, { fill, signal: controller.signal });
    await vi.runAllTimersAsync();
    await result;
    expect(fill).toHaveBeenCalledTimes(1);
    expect(items[1].dataset.auraGhost).toBe("");
  });

  it("fills everything at once under reduced motion", async () => {
    reduce();
    const items = [item(100), item(150)];
    await spawn(items, { x: 0, y: 0 });
    expect(items.every((it) => it.dataset.auraFilled === "")).toBe(true);
  });
});

describe("handOff", () => {
  it("moves the element, then animates from where it was", async () => {
    let box = { left: 10, top: 10, width: 100, height: 50 };
    const animate = vi.fn(done);
    const el = { animate, getBoundingClientRect: () => box } as unknown as HTMLElement;
    const destination = { insertBefore: vi.fn(() => (box = { left: 210, top: 110, width: 200, height: 50 })) } as unknown as Element;
    await handOff(el, destination);
    expect(destination.insertBefore).toHaveBeenCalledWith(el, null);
    const [frames] = animate.mock.calls[0] as unknown as [Array<{ transform: string }>];
    expect(frames[0].transform).toBe("translate(-200.0px, -100.0px) scale(0.500, 1.000)");
    expect(frames[1].transform).toBe("none");
  });

  it("only moves under reduced motion", async () => {
    reduce();
    const animate = vi.fn();
    const destination = { insertBefore: vi.fn() } as unknown as Element;
    await handOff({ animate, getBoundingClientRect: () => ({}) } as unknown as HTMLElement, destination, { before: null });
    expect(destination.insertBefore).toHaveBeenCalled();
    expect(animate).not.toHaveBeenCalled();
  });
});
