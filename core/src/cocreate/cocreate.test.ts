import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { arrange } from "./arrange.ts";
import { carry } from "./carry.ts";
import { notice } from "./notice.ts";
import { suggest } from "./suggest.ts";

const g = globalThis as Record<string, unknown>;
beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  delete g.matchMedia;
});
const reduce = () => (g.matchMedia = () => ({ matches: true }));
const rect = (left: number, top: number, width = 100, height = 40) => ({ left, top, right: left + width, bottom: top + height, width, height });

/** A bare event target with attributes and a dataset. */
const node = (box = rect(0, 0)) => {
  const handlers = new Map<string, (event: unknown) => void>();
  const attrs = new Map<string, string>();
  const vars: Record<string, string> = {};
  return {
    handlers,
    attrs,
    vars,
    dataset: {} as Record<string, string>,
    style: { setProperty: (k: string, v: string) => (vars[k] = v) },
    getBoundingClientRect: () => box,
    setAttribute: (k: string, v: string) => attrs.set(k, v),
    removeAttribute: (k: string) => attrs.delete(k),
    addEventListener: (type: string, fn: (event: unknown) => void) => handlers.set(type, fn),
    removeEventListener: (type: string) => handlers.delete(type),
    setPointerCapture: vi.fn(),
  };
};

describe("notice", () => {
  it("gives each item a nearness from 0 to 1 by distance to its box", () => {
    const a = node(rect(0, 0));
    const b = node(rect(0, 100));
    const near = notice([a, b] as never, { reach: 50 });
    near.at({ x: 50, y: 20 });
    expect(a.vars["--aura-near"]).toBe("1.000");
    expect(b.vars["--aura-near"]).toBe("0.000");
    near.at({ x: 50, y: 75 });
    expect(a.vars["--aura-near"]).toBe("0.300");
    expect(b.vars["--aura-near"]).toBe("0.500");
    near.clear();
    expect([a.vars["--aura-near"], b.vars["--aura-near"]]).toEqual(["0.000", "0.000"]);
  });

  it("measures once, and again only when asked", () => {
    const a = node();
    const spy = vi.spyOn(a, "getBoundingClientRect");
    const near = notice([a] as never);
    near.at({ x: 1, y: 1 });
    near.at({ x: 2, y: 2 });
    expect(spy).toHaveBeenCalledTimes(1);
    near.measure();
    expect(spy).toHaveBeenCalledTimes(2);
  });
});

describe("carry", () => {
  const drag = (options: Parameters<typeof carry>[1]) => {
    const el = node();
    const stop = carry(el as never, options);
    const at = (x: number, y: number) => ({ clientX: x, clientY: y, button: 0, pointerId: 7 });
    return { el, stop, at };
  };

  it("reports movement, marks the target under the pointer, and drops on it", () => {
    const target = node(rect(200, 200));
    const onMove = vi.fn();
    const onDrop = vi.fn();
    const { el, at } = drag({ targets: () => [target] as never, onMove, onDrop });
    el.handlers.get("pointerdown")!(at(10, 10));
    expect(el.setPointerCapture).toHaveBeenCalledWith(7);
    el.handlers.get("pointermove")!(at(60, 40));
    expect(onMove).toHaveBeenLastCalledWith(50, 30, null);
    el.handlers.get("pointermove")!(at(250, 220));
    expect(target.attrs.has("data-aura-over")).toBe(true);
    el.handlers.get("pointerup")!(at(250, 220));
    expect(onDrop).toHaveBeenCalledWith(target, true);
    expect(target.attrs.has("data-aura-over")).toBe(false);
    expect(el.handlers.has("pointermove")).toBe(false);
  });

  it("tells a click from a drag, ignores other buttons, and stops", () => {
    const onDrop = vi.fn();
    const onStart = vi.fn();
    const { el, at, stop } = drag({ onDrop, onStart });
    el.handlers.get("pointerdown")!({ ...at(0, 0), button: 2 });
    expect(onStart).not.toHaveBeenCalled();
    el.handlers.get("pointerdown")!(at(0, 0));
    el.handlers.get("pointerup")!(at(1, 1));
    expect(onDrop).toHaveBeenCalledWith(null, false);
    stop();
    expect(el.handlers.has("pointerdown")).toBe(false);
  });
});

describe("arrange", () => {
  const list = (tops: number[]) => {
    const parent = { children: [] as unknown[], appendChild(child: unknown) { this.children = this.children.filter((c) => c !== child).concat(child); } };
    const items = tops.map(() => ({ dataset: {} as Record<string, string>, animate: vi.fn(() => ({ finished: Promise.resolve() })), getBoundingClientRect: () => rect(0, 0) }));
    // An item's top is 50 px per place in the parent.
    items.forEach((item) => (item.getBoundingClientRect = () => rect(0, parent.children.indexOf(item) * 50)));
    parent.children = [...items];
    return { parent, items };
  };

  it("reorders at once and sends each moved item from its old place, in turn", async () => {
    const { parent, items } = list([0, 50, 100]);
    const [a, b, c] = items;
    const onMove = vi.fn();
    const result = arrange(parent as never, [c, a, b] as never, { onMove });
    expect(parent.children).toEqual([c, a, b]);
    const [frames, timing] = c.animate.mock.calls[0] as unknown as [Array<{ translate: string }>, { delay: number }];
    expect(frames[0].translate).toBe("0.0px 100.0px");
    expect(timing.delay).toBe(0);
    expect((a.animate.mock.calls[0] as unknown as [unknown, { delay: number }])[1].delay).toBe(110);
    await vi.advanceTimersByTimeAsync(120);
    expect(onMove).toHaveBeenCalledTimes(2);
    expect(a.dataset.auraMoving).toBe("");
    await vi.advanceTimersByTimeAsync(1200);
    await result;
    expect(a.dataset.auraMoving).toBeUndefined();
  });

  it("leaves items that did not move, and only reorders under reduced motion", async () => {
    const { parent, items } = list([0, 50]);
    await arrange(parent as never, [items[0], items[1]] as never);
    expect(items[0].animate).not.toHaveBeenCalled();
    reduce();
    await arrange(parent as never, [items[1], items[0]] as never);
    expect(parent.children).toEqual([items[1], items[0]]);
    expect(items[1].animate).not.toHaveBeenCalled();
  });
});

describe("suggest", () => {
  const field = () => {
    const el = node() as ReturnType<typeof node> & Record<string, unknown>;
    const children: Array<{ textContent: string; remove?: () => void }> = [{ textContent: "Our hook " }];
    const selection = { collapse: vi.fn() };
    const document = {
      activeElement: el as unknown,
      createElement: () => {
        const span = { textContent: "", dataset: {} as Record<string, string>, contentEditable: "", setAttribute: vi.fn(), remove: () => void children.splice(children.indexOf(span), 1) };
        return span;
      },
      createTextNode: (data: string) => ({ textContent: data }),
      getSelection: () => selection,
    };
    Object.assign(el, { ownerDocument: document, append: (child: { textContent: string }) => children.push(child) });
    Object.defineProperty(el, "textContent", { get: () => children.map((c) => c.textContent).join("") });
    return { el, children, selection, document };
  };
  const key = (name: string) => ({ key: name, shiftKey: false, preventDefault: vi.fn() });

  it("offers after a pause, a character at a time, and Tab makes it the person's", async () => {
    const { el, children, selection } = field();
    const onOffer = vi.fn();
    const onKeep = vi.fn();
    suggest(el as never, { complete: (text) => (text === "Our hook " ? "lands fast." : ""), onOffer, onKeep });
    el.handlers.get("input")!({});
    await vi.advanceTimersByTimeAsync(1099);
    expect(children).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(2);
    expect(onOffer).toHaveBeenCalledWith("lands fast.");
    expect(children[1].textContent).toBe("l");
    await vi.advanceTimersByTimeAsync(26 * 4);
    expect(children[1].textContent).toBe("lands");
    const tab = key("Tab");
    el.handlers.get("keydown")!(tab);
    expect(tab.preventDefault).toHaveBeenCalled();
    expect(el.textContent).toBe("Our hook lands fast.");
    expect(selection.collapse).toHaveBeenCalledWith(children[1], 11);
    expect(onKeep).toHaveBeenCalledWith("lands fast.");
  });

  it("Escape or any edit removes it and leaves the field as typed", async () => {
    const { el } = field();
    const onDismiss = vi.fn();
    suggest(el as never, { complete: () => "lands fast.", onDismiss, idle: 10 });
    el.handlers.get("input")!({});
    await vi.advanceTimersByTimeAsync(400);
    el.handlers.get("keydown")!(key("Escape"));
    expect(el.textContent).toBe("Our hook ");
    el.handlers.get("input")!({});
    await vi.advanceTimersByTimeAsync(400);
    el.handlers.get("beforeinput")!({});
    expect(el.textContent).toBe("Our hook ");
    expect(onDismiss).toHaveBeenCalledTimes(2);
    el.handlers.get("keydown")!(key("Tab"));
    expect(el.textContent).toBe("Our hook ");
  });

  it("never offers when the field is not focused, and stops cleanly", async () => {
    const { el, document, children } = field();
    const complete = vi.fn(() => "x");
    const stop = suggest(el as never, { complete, idle: 10 });
    document.activeElement = null;
    el.handlers.get("input")!({});
    await vi.advanceTimersByTimeAsync(50);
    expect(complete).not.toHaveBeenCalled();
    document.activeElement = el;
    el.handlers.get("input")!({});
    await vi.advanceTimersByTimeAsync(50);
    expect(children).toHaveLength(2);
    stop();
    expect(children).toHaveLength(1);
    expect(el.handlers.size).toBe(0);
  });

  it("shows the whole suggestion at once under reduced motion", async () => {
    reduce();
    const { el, children } = field();
    suggest(el as never, { complete: () => "lands fast.", idle: 10 });
    el.handlers.get("input")!({});
    await vi.advanceTimersByTimeAsync(20);
    expect(children[1].textContent).toBe("lands fast.");
  });
});
