import { afterEach, describe, expect, it, vi } from "vitest";
import { reflow } from "./index.ts";

const g = globalThis as Record<string, unknown>;
afterEach(() => delete g.matchMedia);

const list = () => {
  const container = { children: [] as Array<ReturnType<typeof item>> };
  function item() {
    const self = { animate: vi.fn(() => ({ finished: Promise.resolve() })), getBoundingClientRect: () => ({ left: 0, top: container.children.indexOf(self) * 40 }) };
    return self;
  }
  container.children = [item(), item()];
  return { container, item };
};

describe("reflow", () => {
  it("slides what moved, brings in what is new, and leaves the rest alone", () => {
    const { container, item } = list();
    const [a, b] = container.children;
    const added = item();
    reflow(container as never, () => container.children.splice(1, 0, added));
    expect(a.animate).not.toHaveBeenCalled();
    expect((b.animate.mock.calls[0] as unknown as [Array<{ transform: string }>])[0][0].transform).toBe("translate(0.0px, -40.0px)");
    const [frames, timing] = added.animate.mock.calls[0] as unknown as [Array<{ opacity: number }>, { fill: string; easing: string }];
    expect(frames[0].opacity).toBe(0);
    expect(timing.fill).toBe("backwards");
    expect(timing.easing.startsWith("linear(")).toBe(true);
  });

  it("only makes the change under reduced motion, and copes with an emptied list", () => {
    g.matchMedia = () => ({ matches: true });
    const { container } = list();
    const [a, b] = container.children;
    reflow(container as never, () => container.children.reverse());
    expect(container.children).toEqual([b, a]);
    expect(a.animate).not.toHaveBeenCalled();
    delete g.matchMedia;
    expect(() => reflow(container as never, () => (container.children = []))).not.toThrow();
  });
});
