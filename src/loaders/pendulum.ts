import { TAU, dot, lerp, mix, pick, type LoaderDef } from '../core';

interface S { n: number; colors: string[] }
const CYCLE = 14, BASE = 9;

/** a pendulum wave: each bob swings one more time per cycle than the one above, so they drift in and out of phase */
const pendulum: LoaderDef<S> = {
  name: 'pendulum', kind: 'canvas', size: 48, still: 7, label: 'Loading',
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
      const x = (k: number) => cx + A * Math.cos(TAU * f * (t - k * .008));
      // a tapered tail whose length is the bob's own speed, then the bob
      g.strokeStyle = c;
      g.lineCap = 'round';
      for (let k = 1; k <= 6; k++) {
        g.globalAlpha = .3 * (1 - k / 7);
        g.lineWidth = r * 2 * (1 - k / 7);
        g.beginPath(); g.moveTo(x(k - 1), y); g.lineTo(x(k), y); g.stroke();
      }
      g.globalAlpha = 1;
      g.fillStyle = c;
      dot(g, x(0), y, r);
    });
    g.globalAlpha = 1;
  },
};
export default pendulum;
