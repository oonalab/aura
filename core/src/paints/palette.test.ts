import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MARKS, type Light } from "./lights.ts";

// The palette is defined once, in the registry. These tests recompute the claims the docs
// make about it, so a colour cannot be changed without the claims being checked again.
const registry = JSON.parse(readFileSync(new URL("../../../registry/registry.json", import.meta.url), "utf8")) as {
  items: Array<{ name: string; cssVars?: { light: Record<string, string>; dark: Record<string, string> } }>;
};
const vars = registry.items.find((item) => item.name === "aura/lights")?.cssVars as { light: Record<string, string>; dark: Record<string, string> };
const LIGHTS = Object.keys(MARKS) as Light[];

const rgb = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const linear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const luminance = (hex: string): number => {
  const [r, g, b] = rgb(hex).map(linear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// Machado, Oliveira and Fernandes (2009), severity 1.0, applied in linear RGB.
const SIMULATE: Record<string, number[][]> = {
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
const oklab = ([r, g, b]: number[]): number[] => {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
/** Distance between two colours as one kind of colour blindness sees them, in OKLab × 100. */
const apart = (a: string, b: string, kind: string): number => {
  const seen = (hex: string): number[] => {
    const lin = rgb(hex).map(linear);
    return oklab(SIMULATE[kind].map((row) => Math.min(1, Math.max(0, row[0] * lin[0] + row[1] * lin[1] + row[2] * lin[2]))));
  };
  const [x, y] = [seen(a), seen(b)];
  return 100 * Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
};

const DARK_PAGE = "#0a0a0a"; // oklch(0.145 0 0), shadcn's dark background
const INK_SURFACE = "#171717"; // oklch(0.205 0 0), shadcn's dark card and Aura's capsule

describe("the lights palette", () => {
  it("defines three steps of seven lights for both schemes", () => {
    for (const light of LIGHTS) for (const step of ["", "-mark", "-ink"]) for (const scheme of [vars.light, vars.dark]) expect(scheme[`aura-${light}${step}`]).toMatch(/^#[0-9a-f]{6}$/);
  });

  it("keeps the engine's fallback marks equal to the registry's", () => {
    for (const light of LIGHTS) expect(MARKS[light]).toBe(vars.light[`aura-${light}-mark`]);
  });

  it("a shape on white (the mark step) reaches 3 to 1", () => {
    for (const light of LIGHTS) expect(contrast(vars.light[`aura-${light}-mark`], "#ffffff"), light).toBeGreaterThanOrEqual(3);
  });

  it("small text on white (the ink step) reaches 4.5 to 1", () => {
    for (const light of LIGHTS) expect(contrast(vars.light[`aura-${light}-ink`], "#ffffff"), light).toBeGreaterThanOrEqual(4.5);
  });

  it("a light on the dark page reaches 6 to 1, and 5.5 to 1 on an ink capsule", () => {
    for (const light of LIGHTS) {
      expect(contrast(vars.dark[`aura-${light}`], DARK_PAGE), light).toBeGreaterThanOrEqual(6);
      expect(contrast(vars.dark[`aura-${light}`], INK_SURFACE), light).toBeGreaterThanOrEqual(5.5);
    }
  });

  it("blue and coral stay apart under every kind of colour blindness", () => {
    for (const kind of Object.keys(SIMULATE)) expect(apart(vars.light["aura-blue-mark"], vars.light["aura-coral-mark"], kind), kind).toBeGreaterThanOrEqual(8);
  });

  it("blue and violet do not, which is why a prediction is dashed and labelled", () => {
    const closest = Math.min(apart(vars.light["aura-blue-mark"], vars.light["aura-violet-mark"], "protan"), apart(vars.light["aura-blue-mark"], vars.light["aura-violet-mark"], "deutan"));
    expect(closest).toBeLessThan(apart(vars.light["aura-blue-mark"], vars.light["aura-coral-mark"], "protan"));
  });
});
