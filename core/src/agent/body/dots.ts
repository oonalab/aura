import type { Painter } from "../body.ts";
import { BUCKETS, depthStep, fadeStep, FOCAL, nearness, STRIDE, type FrameState } from "../frame.ts";
import { TAU } from "../math.ts";

/** How a body made of dots sizes and shades them. */
export interface DotStyle {
  /** Dot radius in CSS pixels for a nearness, a perspective scale and whether it is active. */
  radius(near: number, scale: number, hot: boolean): number;
  /** Opacity for a depth step, a fade step and whether it is active. */
  opacity(depth: number, fade: number, hot: boolean): number;
  /** Skip the last dot of a line when it lands on the first, so closed loops do not double up. */
  closeLoops?: boolean;
}

type Visit = (x: number, y: number, r: number, bucket: number, s: number) => void;

function each(state: FrameState, size: number, style: DotStyle, visit: Visit): void {
  const { points, band, count } = state;
  const per = band.along;
  let firstX = 0;
  let firstY = 0;
  for (let s = 0; s < count; s++) {
    const i = s * STRIDE;
    const alpha = points[i + 3];
    const z = points[i + 2];
    const scale = FOCAL / (FOCAL - z);
    const x = size / 2 + points[i] * band.radius * scale;
    const y = size / 2 - points[i + 1] * band.radius * scale;
    if (style.closeLoops) {
      const k = s % per;
      if (k === 0) {
        firstX = x;
        firstY = y;
      } else if (k === per - 1 && Math.hypot(x - firstX, y - firstY) < 0.5) continue;
    }
    if (alpha < 0.04) continue;
    const near = nearness(z);
    const hot = points[i + 4] > 0.5;
    visit(x, y, style.radius(near, scale, hot), depthStep(near) * 6 + (hot ? 3 : 0) + fadeStep(alpha), s);
  }
}

/** A canvas painter for a body of dots. Allocates once, then nothing per frame. */
export function dotPainter(state: FrameState, size: number, style: DotStyle): Painter {
  const xs = new Float32Array(state.count);
  const ys = new Float32Array(state.count);
  const rs = new Float32Array(state.count);
  const bucket = new Uint8Array(state.count);
  const counts = new Uint16Array(BUCKETS);
  const store: Visit = (x, y, r, b, s) => {
    xs[s] = x;
    ys[s] = y;
    rs[s] = r;
    bucket[s] = b;
    counts[b]++;
  };
  return {
    paint(ctx, ink, accent) {
      counts.fill(0);
      bucket.fill(255);
      each(state, size, style, store);
      for (let b = 0; b < BUCKETS; b++) {
        if (counts[b] === 0) continue;
        const hot = b % 6 >= 3;
        ctx.globalAlpha = Math.min(1, style.opacity(Math.floor(b / 6), b % 3, hot));
        ctx.fillStyle = hot && accent ? accent : ink;
        ctx.beginPath();
        for (let s = 0; s < state.count; s++) {
          if (bucket[s] !== b) continue;
          ctx.moveTo(xs[s] + rs[s], ys[s]);
          ctx.arc(xs[s], ys[s], rs[s], 0, TAU);
        }
        ctx.fill();
      }
    },
  };
}

const round = (n: number): string => String(Math.round(n * 10) / 10);

/** The frame as `<g>` groups of circles, one per opacity level, far to near. */
export function dotSvg(state: FrameState, size: number, style: DotStyle): string {
  const groups = new Map<number, string>();
  each(state, size, style, (x, y, r, b) => {
    groups.set(b, `${groups.get(b) ?? ""}<circle cx="${round(x)}" cy="${round(y)}" r="${round(r)}"/>`);
  });
  let out = "";
  for (const b of [...groups.keys()].sort((p, q) => p - q)) {
    const opacity = Math.min(1, style.opacity(Math.floor(b / 6), b % 3, b % 6 >= 3));
    out += `<g opacity="${Math.round(opacity * 100) / 100}">${groups.get(b)}</g>`;
  }
  return out;
}
