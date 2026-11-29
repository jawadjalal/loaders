import { dot, lerp, pick, type LoaderDef } from '../core';

interface S { n: number; ph: number }

/** two ripples cross a grid of dots; where they meet, the dots swell into the accent */
const dotfield: LoaderDef<S> = {
  name: 'dotfield', kind: 'canvas', size: 48, still: 1.1, label: 'Loading',
  setup: ({ p, rnd }) => ({ n: Math.round(lerp(9, 17, p.density)), ph: rnd() * 6.28 }),
  frame({ g, p, s }, t) {
    if (!g) return;
    const S = p.h, ox = (p.w - S) / 2, m = S * .1, step = (S - 2 * m) / (s.n - 1), k = 10 / S;
    const ax = ox + S * (.5 + .3 * Math.cos(t * .5 + s.ph)), ay = S * (.5 + .3 * Math.sin(t * .5 + s.ph));
    const bx = ox + S * (.5 + .3 * Math.cos(t * .37 + s.ph + 3)), by = S * (.5 + .3 * Math.sin(t * .41 + s.ph + 3));
    const accent = pick(p.palette, 0), hot: number[] = [];
    g.fillStyle = p.ink;
    g.globalAlpha = .3;
    for (let j = 0; j < s.n; j++) for (let i = 0; i < s.n; i++) {
      const x = ox + m + i * step, y = m + j * step;
      const v = (Math.sin(Math.hypot(x - ax, y - ay) * k - t * 3.2) + Math.sin(Math.hypot(x - bx, y - by) * k - t * 2.7)) / 4 + .5;
      const r = step * lerp(.06, .42, v * v * v);
      if (v > .78) hot.push(x, y, r); else dot(g, x, y, r);
    }
    g.fillStyle = accent;
    g.globalAlpha = 1;
    for (let i = 0; i < hot.length; i += 3) dot(g, hot[i] ?? 0, hot[i + 1] ?? 0, hot[i + 2] ?? 0);
  },
};
export default dotfield;
