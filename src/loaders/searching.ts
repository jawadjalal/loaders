import { dot, lerp, pick, type LoaderDef } from '../core';

interface S { n: number; ph: number }

/** a lens drifts over a grid of dots and magnifies what is under it */
const searching: LoaderDef<S> = {
  name: 'searching', kind: 'canvas', size: 48, stroke: 1 / 30, still: .8, label: 'Searching',
  setup: ({ p, rnd }) => ({ n: Math.round(lerp(7, 13, p.density)) | 1, ph: rnd() * 6 }),
  frame({ g, p, s }, t) {
    if (!g) return;
    const S = p.h, ox = (p.w - S) / 2, m = S * .12, step = (S - 2 * m) / (s.n - 1), R = S * .2;
    const lx = ox + S * (.46 + .2 * Math.sin(t * .9 + s.ph)), ly = S * (.46 + .2 * Math.sin(t * 1.37 + s.ph * 2));
    const accent = pick(p.palette, 0);
    for (let j = 0; j < s.n; j++) for (let i = 0; i < s.n; i++) {
      let x = ox + m + i * step, y = m + j * step;
      const dx = x - lx, dy = y - ly, d = Math.hypot(dx, dy), u = d / R;
      let r = S * .016;
      if (u < 1) {
        const k = Math.pow(u, .62) / (u || 1);
        x = lx + dx * k; y = ly + dy * k;
        r *= 1 + 1.6 * (1 - u);
        g.fillStyle = accent; g.globalAlpha = .9;
      } else { g.fillStyle = p.ink; g.globalAlpha = .22; }
      dot(g, x, y, r);
    }
    g.globalAlpha = .85;
    g.strokeStyle = p.ink;
    g.lineWidth = p.stroke;
    g.beginPath();
    g.arc(lx, ly, R, 0, Math.PI * 2);
    g.stroke();
    g.lineWidth = p.stroke * 2.2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(lx + R * .74, ly + R * .74);
    g.lineTo(lx + R * 1.34, ly + R * 1.34);
    g.stroke();
    g.globalAlpha = 1;
  },
};
export default searching;
