import type { Coord } from './types';

function rot(n: number, x: number, y: number, rx: number, ry: number): Coord {
  if (ry === 0) {
    if (rx === 1) {
      x = n - 1 - x;
      y = n - 1 - y;
    }
    return { x: y, y: x };
  }
  return { x, y };
}

export function d2xy(n: number, d: number): Coord {
  let t = d;
  let x = 0;
  let y = 0;
  for (let s = 1; s < n; s *= 2) {
    const rx = 1 & Math.floor(t / 2);
    const ry = 1 & (t ^ rx);
    const pt = rot(s, x, y, rx, ry);
    x = pt.x;
    y = pt.y;
    x += s * rx;
    y += s * ry;
    t = Math.floor(t / 4);
  }
  return { x, y };
}

export function xy2d(n: number, x: number, y: number): number {
  let d = 0;
  for (let s = Math.floor(n / 2); s > 0; s = Math.floor(s / 2)) {
    const rx = (x & s) > 0 ? 1 : 0;
    const ry = (y & s) > 0 ? 1 : 0;
    d += s * s * ((3 * rx) ^ ry);
    const pt = rot(s, x, y, rx, ry);
    x = pt.x;
    y = pt.y;
  }
  return d;
}

export const ORDER = 5;
export const GRID_SIZE = Math.pow(2, ORDER);
export const NUM_ITEMS = GRID_SIZE * GRID_SIZE; // 1024
export const hilbertMapping: Coord[] = Array.from({ length: NUM_ITEMS }, (_, d) => d2xy(GRID_SIZE, d));
