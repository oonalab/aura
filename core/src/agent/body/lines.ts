import type { Body, Painter } from "../body.ts";
import { BUCKETS, depthStep, FADE, fadeStep, fewer, FOCAL, nearness, STRIDE, type FrameState } from "../frame.ts";
import { LINE_DEPTH, lineLayout } from "./line-layout.ts";

interface Stroke {
  base: number;
  hot: number;
}

const strokeFor = (state: FrameState, size: number): Stroke => {
  const { band } = state;
  return {
    base: Math.max(0.9, size * (band.small ? 0.05 : band.mid ? 0.012 : 0.0068)) * fewer(state.lines, 0.5),
    hot: band.small ? 1.3 : 1.8,
  };
};
const widthOf = (stroke: Stroke, b: number): number =>
  stroke.base * (0.75 + 0.4 * (Math.floor(b / 6) / 3)) * (b % 6 >= 3 ? stroke.hot : 1);
const opacityOf = (b: number): number =>
  Math.min(1, LINE_DEPTH[Math.floor(b / 6)] * FADE[b % 3] + (b % 6 >= 3 ? 0.3 : 0));

type Visit = (x0: number, y0: number, x1: number, y1: number, bucket: number, s: number) => void;

/* Walk every segment between neighbouring dots of a line. */
function each(state: FrameState, size: number, visit: Visit): void {
  const { points, band, count } = state;
  const per = band.along;
  let px = 0;
  let py = 0;
  let pz = 0;
  for (let s = 0; s < count; s++) {
    const i = s * STRIDE;
    const z = points[i + 2];
    const scale = FOCAL / (FOCAL - z);
    const x = size / 2 + points[i] * band.radius * scale;
    const y = size / 2 - points[i + 1] * band.radius * scale;
    if (s % per !== 0) {
      const alpha = Math.min(points[i + 3], points[i - 2]);
      if (alpha >= 0.04) {
        const hot = (points[i + 4] + points[i - 1]) / 2 > 0.5;
        const depth = depthStep((nearness(z) + nearness(pz)) / 2);
        visit(px, py, x, y, depth * 6 + (hot ? 3 : 0) + fadeStep(alpha), s);
      }
    }
    px = x;
    py = y;
    pz = z;
  }
}

function painter(state: FrameState, size: number): Painter {
  const stroke = strokeFor(state, size);
  const coords = new Float32Array(state.count * 4);
  const bucket = new Uint8Array(state.count);
  const counts = new Uint16Array(BUCKETS);
  const store: Visit = (x0, y0, x1, y1, b, s) => {
    coords[s * 4] = x0;
    coords[s * 4 + 1] = y0;
    coords[s * 4 + 2] = x1;
    coords[s * 4 + 3] = y1;
    bucket[s] = b;
    counts[b]++;
  };
  return {
    paint(ctx, ink, accent) {
      counts.fill(0);
      bucket.fill(255);
      each(state, size, store);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let b = 0; b < BUCKETS; b++) {
        if (counts[b] === 0) continue;
        ctx.globalAlpha = opacityOf(b);
        ctx.strokeStyle = b % 6 >= 3 && accent ? accent : ink;
        ctx.lineWidth = widthOf(stroke, b);
        ctx.beginPath();
        for (let s = 0; s < state.count; s++) {
          if (bucket[s] !== b) continue;
          ctx.moveTo(coords[s * 4], coords[s * 4 + 1]);
          ctx.lineTo(coords[s * 4 + 2], coords[s * 4 + 3]);
        }
        ctx.stroke();
      }
    },
  };
}

const round = (n: number): string => String(Math.round(n * 10) / 10);

function svg(state: FrameState, size: number): string {
  const stroke = strokeFor(state, size);
  const paths = new Map<number, string>();
  each(state, size, (x0, y0, x1, y1, b) => {
    paths.set(b, `${paths.get(b) ?? ""}M${round(x0)} ${round(y0)}L${round(x1)} ${round(y1)}`);
  });
  let out = "";
  for (const b of [...paths.keys()].sort((p, q) => p - q)) {
    out += `<path d="${paths.get(b)}" stroke-width="${round(widthOf(stroke, b))}" opacity="${Math.round(opacityOf(b) * 100) / 100}"/>`;
  }
  return `<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${out}</g>`;
}

/**
 * A globe of lines with one signature line in front. Each action bends the same lines into
 * a different shape; lines start to morph one after another.
 */
export const lines: Body = { name: "lines", ...lineLayout, painter, svg };
