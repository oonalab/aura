/** A dot in agent space: `[x, y, z, alpha, hot]`, each axis roughly -1 to 1. */
export type Dot = Float32Array | number[];

export const PI = Math.PI;
export const TAU = 2 * PI;

export const clamp = (x: number, lo = 0, hi = 1): number => Math.max(lo, Math.min(hi, x));
export const smooth = (t: number): number => t * t * (3 - 2 * t);
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
export const fract = (x: number): number => x - Math.floor(x);
/** A stable pseudo-random number in 0..1 for an index. */
export const hash = (n: number): number => fract(Math.sin(n * 127.1 + 311.7) * 43758.5453);

/** Turn a point by yaw (about y) then pitch (about x), writing into `out[0..2]`. */
export function rotate(x: number, y: number, z: number, yaw: number, pitch: number, out: Dot): void {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  out[0] = x1;
  out[1] = y * cp - z1 * sp;
  out[2] = y * sp + z1 * cp;
}

const GOLDEN = PI * (3 - Math.sqrt(5));

/** Point `i` of `n` spread evenly over a unit sphere, written into `out[0..2]`. */
export function fibonacci(i: number, n: number, out: Dot): void {
  const y = 1 - (2 * (i + 0.5)) / n;
  const r = Math.sqrt(1 - y * y);
  const a = i * GOLDEN;
  out[0] = r * Math.cos(a);
  out[1] = y;
  out[2] = r * Math.sin(a);
}

/** Point `along` (0..1) of meridian `line` of `lines` on a unit globe, written into `out[0..2]`. */
export function meridian(line: number, lines: number, along: number, out: Dot): void {
  const th = (line / lines) * PI;
  const a = along * TAU;
  out[0] = Math.sin(a) * Math.cos(th);
  out[1] = Math.cos(a);
  out[2] = Math.sin(a) * Math.sin(th);
}

/** How many text-like rows a number of lines makes, for actions that draw rows. */
export const rowsFor = (lines: number): number => Math.min(lines, lines >= 9 ? 5 : 3);
