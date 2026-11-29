import { clamp, lerp, pick, type LoaderDef } from '../core';

interface S { n: number }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** a pulse of light, ordered-dithered to square pixels: a core that breathes and rings that leave it */
const dither: LoaderDef<S> = {
  name: 'dither', kind: 'canvas', size: 48, still: .5, label: 'Loading',
  setup: ({ p }) => ({ n: Math.round(lerp(12, 28, p.density)) }),
  frame({ g, p, s }, t) {
    if (!g) return;
    const S = p.h, n = s.n, cell = S / n, ox = (p.w - S) / 2, gap = cell > 4 ? cell * .14 : 0;
    const core = .26 + .07 * Math.sin(t * 2.4), ring = (t % 1.7) / 1.7, accent = pick(p.palette, 0);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const r = Math.hypot(i + .5 - n / 2, j + .5 - n / 2) / (n / 2);
      const a = clamp(1 - r / core) ** .8, b = Math.exp(-(((r - ring * .95) / .09) ** 2)) * (1 - ring) * .9;
      const th = ((BAYER[(j % 4) * 4 + (i % 4)] ?? 0) + .5) / 16;
      if (a > th) { g.fillStyle = accent; g.globalAlpha = 1; }
      else if (b > th) { g.fillStyle = p.ink; g.globalAlpha = .8; }
      else continue;
      g.fillRect(ox + i * cell + gap / 2, j * cell + gap / 2, cell - gap, cell - gap);
    }
    g.globalAlpha = 1;
  },
};
export default dither;
