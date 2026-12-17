import { describe, expect, it } from "vitest";
import { spring } from "./spring.ts";

describe("spring", () => {
  it("starts at 0 and settles at 1", () => {
    const s = spring();
    expect(s.at(0)).toBeCloseTo(0, 6);
    expect(s.at(s.duration / 1000)).toBeCloseTo(1, 2);
  });

  it("overshoots only when it bounces", () => {
    const peak = (bounce: number) => {
      const s = spring({ duration: 0.5, bounce });
      let max = 0;
      for (let t = 0; t <= s.duration / 1000; t += 0.005) max = Math.max(max, s.at(t));
      return max;
    };
    expect(peak(0)).toBeLessThanOrEqual(1);
    expect(peak(0.45)).toBeGreaterThan(1.05);
  });

  it("emits a linear() easing that begins at 0 and ends at 1", () => {
    const { easing } = spring({ duration: 0.3, bounce: 0.15 });
    expect(easing).toMatch(/^linear\(0,.+,1\)$/);
  });

  it("matches the flow token the theme ships", () => {
    const s = spring({ duration: 0.5, bounce: 0.3 });
    expect(s.duration).toBe(706);
    expect(s.stiffness).toBe(158);
  });

  it("clamps a bounce of 1 instead of dividing by zero", () => {
    const s = spring({ bounce: 1 });
    expect(Number.isFinite(s.at(0.2))).toBe(true);
  });
});
