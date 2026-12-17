import type { Action } from "../action.ts";
import { hash, meridian, PI, rotate, TAU, type Dot } from "../math.ts";

/* Solving. The globe scrambles itself with a run of quarter turns, then undoes them one by
   one until it is whole again, and rests. Each turn spins one slab of the globe (a quarter of
   its depth along x, y or z) and leaves it turned, so the scramble builds up and is visibly
   put right. The turning slab is marked active. */
const TURNS = 10;
const SLOT = 0.42;
const REST = 1.2;
const AXIS = new Uint8Array(TURNS);
const LOW = new Float32Array(TURNS);
const DIR = new Float32Array(TURNS);
for (let i = 0; i < TURNS; i++) {
  AXIS[i] = Math.min(2, Math.floor(hash(i * 3 + 1.3) * 3));
  LOW[i] = -1 + 0.5 * Math.min(3, Math.floor(hash(i * 7 + 2.1) * 4));
  DIR[i] = hash(i * 5 + 3.7) < 0.5 ? 1 : -1;
}

const amount = new Float32Array(TURNS);
let solvedAt = Number.NaN;
let active = -1;

/* How far each turn has gone at time t. Cached, since every dot of a frame asks. */
function solve(t: number): void {
  if (t === solvedAt) return;
  solvedAt = t;
  amount.fill(0);
  active = -1;
  const run = 2 * TURNS * SLOT;
  const tc = t % (run + REST);
  if (tc >= run) return;
  const k = Math.floor(tc / SLOT);
  const p = Math.min(1, (tc - k * SLOT) / SLOT / 0.7);
  const eased = 1 - Math.pow(1 - p, 3);
  const j = k < TURNS ? k : 2 * TURNS - 1 - k; // scramble forwards, then solve backwards
  for (let i = 0; i < j; i++) amount[i] = 1;
  amount[j] = k < TURNS ? eased : 1 - eased;
  active = j;
}

/* Apply every turn so far to a point. Returns whether it sits in the turning slab. */
function scramble(q: Dot): boolean {
  let hot = false;
  for (let i = 0; i < TURNS; i++) {
    if (amount[i] <= 0) continue;
    const axis = AXIS[i];
    if (q[axis] < LOW[i] || q[axis] >= LOW[i] + 0.5) continue;
    if (i === active) hot = true;
    const a = (DIR[i] * PI * amount[i]) / 2;
    const a1 = (axis + 1) % 3;
    const a2 = (axis + 2) % 3;
    const b = q[a1];
    const d = q[a2];
    q[a1] = b * Math.cos(a) - d * Math.sin(a);
    q[a2] = b * Math.sin(a) + d * Math.cos(a);
  }
  return hot;
}

/* For the sphere: dots on a latitude and longitude grid, so a turned slab shows as a clean
   break. The largest grid that fits in `count` dots, cached per count. */
const grids = new Map<number, Float32Array>();
function gridFor(count: number): Float32Array {
  const cached = grids.get(count);
  if (cached) return cached;
  const build = (rings: number): number[] => {
    const points: number[] = [];
    const density = Math.round(rings * 2.6);
    for (let li = 0; li <= rings; li++) {
      const lat = -PI / 2 + (li / rings) * PI;
      const around = Math.max(1, Math.round(Math.abs(Math.cos(lat)) * density));
      for (let j = 0; j < around; j++) {
        const lon = (j / around) * TAU;
        points.push(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon));
      }
    }
    return points;
  };
  let rings = 4;
  let points = build(rings).slice(0, count * 3);
  for (;;) {
    const next = build(rings + 1);
    if (next.length > count * 3) break;
    rings++;
    points = next;
  }
  const grid = new Float32Array(points);
  grids.set(count, grid);
  return grid;
}

const here = new Float32Array(3);
const ahead = new Float32Array(3);

/**
 * Solving: the globe scrambles itself slab by slab, then turns every slab back until it is
 * whole, and rests. The turning slab is marked active. A full cycle takes about ten seconds.
 */
export const working: Action = {
  name: "working",
  place(_, t, env, out) {
    solve(t);
    const step = 1 / (env.count / env.lines - 1);
    meridian(env.line, env.lines, env.along, here);
    const hot = scramble(here);
    // Where a turned slab has cut a line, leave a gap rather than a stretched chord.
    meridian(env.line, env.lines, env.along + step, ahead);
    scramble(ahead);
    const cut = Math.hypot(here[0] - ahead[0], here[1] - ahead[1], here[2] - ahead[2]) > Math.max(0.3, 2.4 * TAU * step);
    rotate(here[0] * 0.95, here[1] * 0.95, here[2] * 0.95, t * 0.5, 0.35 + 0.1 * Math.sin(t * 0.9), out);
    out[3] = cut ? 0 : 1;
    out[4] = hot ? 1 : 0;
  },
  scatter(i, t, env, out) {
    solve(t);
    const grid = gridFor(env.count);
    if (i * 3 >= grid.length) {
      out[0] = out[1] = out[2] = 0;
      out[3] = 0;
      return;
    }
    here[0] = grid[i * 3];
    here[1] = grid[i * 3 + 1];
    here[2] = grid[i * 3 + 2];
    const hot = scramble(here);
    rotate(here[0] * 0.95, here[1] * 0.95, here[2] * 0.95, t * 0.5, 0.35 + 0.1 * Math.sin(t * 0.9), out);
    out[4] = hot ? 1 : 0;
  },
};
