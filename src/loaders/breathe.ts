import { lerp, noise, pick, rr, type LoaderDef } from '../core';

interface S { n: number; hot: Set<number>; z: number }

/** a grid of squares breathing and turning on a slow noise field */
const breathe: LoaderDef<S> = {
  name: 'breathe', kind: 'canvas', size: 48, still: 2, label: 'Loading',
  setup({ p, rnd }) {
    const n = Math.round(lerp(4, 8, p.density)), hot = new Set<number>();
    while (hot.size < Math.max(1, Math.round(n * n * .08))) hot.add(Math.floor(rnd() * n * n));
    return { n, hot, z: rnd() * 100 };
  },
  frame({ g, p, s }, t) {
    if (!g) return;
    const S = p.h, m = S * .1, cell = (S - 2 * m) / s.n, ox = (p.w - S) / 2;
    for (let j = 0; j < s.n; j++) for (let i = 0; i < s.n; i++) {
      const v = noise(i * .42, j * .42, s.z + t * .55), k = .5 + .5 * v, z = cell * lerp(.18, .86, k * k);
      const hot = s.hot.has(j * s.n + i);
      g.save();
      g.translate(ox + m + (i + .5) * cell, m + (j + .5) * cell);
      g.rotate(v * 1.1);
      g.fillStyle = hot ? pick(p.palette, i + j) : p.ink;
      g.globalAlpha = hot ? 1 : lerp(.25, .9, k);
      rr(g, -z / 2, -z / 2, z, z, z * .2);
      g.fill();
      g.restore();
    }
  },
};
export default breathe;
