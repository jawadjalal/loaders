import { TAU, dot, lerp, mix, pick, type LoaderDef } from '../core';

interface S { n: number; colors: string[] }
const CYCLE = 14, BASE = 9;

/** a pendulum wave: each bob swings one more time per cycle than the one above, so they drift in and out of phase */
const pendulum: LoaderDef<S> = {
  name: 'pendulum', kind: 'canvas', size: 48, still: 4.2, label: 'Loading',
  palette: ['#2E5BFF', '#C2410C'],
  setup({ p }) {
    const n = Math.round(lerp(9, 21, p.density));
    return { n, colors: Array.from({ length: n }, (_, i) => mix(pick(p.palette, 0), pick(p.palette, 1), i / (n - 1))) };
  },
  frame({ g, p, s }, t) {
    if (!g) return;
    const S = p.h, cx = p.w / 2, m = S * .12, step = (S - 2 * m) / (s.n - 1), A = S * .36, r = Math.min(step * .42, S * .05);
    g.strokeStyle = p.ink;
    g.lineWidth = 1;
    g.globalAlpha = .1;
    g.beginPath();
    g.moveTo(cx, m - step * .6);
    g.lineTo(cx, S - m + step * .6);
    g.stroke();
    s.colors.forEach((c, i) => {
      const f = (BASE + i) / CYCLE, y = m + i * step;
      g.fillStyle = c;
      for (let k = 3; k >= 0; k--) {
        const x = cx + A * Math.cos(TAU * f * (t - k * .022));
        g.globalAlpha = k ? .12 * (4 - k) : 1;
        dot(g, x, y, r);
      }
    });
    g.globalAlpha = 1;
  },
};
export default pendulum;
