export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Where v sits between a and b, clamped to 0..1. Every beat is written in this unit. */
export const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const smoothstep = (t: number) => t * t * (3 - 2 * t);
export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const easeInCubic = (t: number) => t * t * t;
/** Frame-rate independent exponential smoothing toward a target. */
export const damp = (current: number, target: number, lambda: number, dt: number) =>
  lerp(current, target, 1 - Math.exp(-lambda * dt));

/**
 * Opacity of a beat whose window is [a, b]: fades in over the first fifth,
 * holds, fades out over the last fifth. A held beat never fades out.
 */
export function beatOpacity(p: number, a: number, b: number, hold = false): number {
  const w = b - a;
  const edge = Math.min(0.22 * w, 0.06);
  const fin = smoothstep(range(p, a, a + edge));
  const fout = hold ? 1 : 1 - smoothstep(range(p, b - edge, b));
  return clamp(fin * fout);
}

/** Progress through a tall section whose child is sticky: 0 at top meeting top, 1 when unpinning. */
export function pinProgress(top: number, height: number, vh: number): number {
  return clamp(-top / Math.max(1, height - vh));
}

/** Progress of a plain section passing the viewport: 0 when its top hits the bottom, 1 when its bottom leaves the top. */
export function passProgress(top: number, height: number, vh: number): number {
  return clamp((vh - top) / Math.max(1, height + vh));
}
