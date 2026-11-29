import { TAU, clamp, lerp, pick, type LoaderDef } from '../core';

interface S { n: number; dir: number }

/** nested polygons, each stepping round by one vertex at a time, slightly out of step with the next */
const polygon: LoaderDef<S> = {
  name: 'polygon', kind: 'canvas', size: 48, stroke: 1 / 32, easing: 'spring', still: .5, label: 'Loading',
  setup: ({ p, rnd }) => ({ n: Math.round(lerp(3, 6, p.density)), dir: rnd() < .5 ? 1 : -1 }),
  frame({ g, p, s }, t) {
    if (!g) return;
    const S = p.h, cx = p.w / 2, cy = S / 2, P = 1.3;
    g.lineJoin = 'round';
    for (let i = 0; i < s.n; i++) {
      const sides = 3 + i, R = S * lerp(.12, .44, s.n < 2 ? 1 : i / (s.n - 1)), u = t - i * .09;
      const k = Math.floor(u / P), f = p.ease(clamp((u - k * P) / (P * .6)));
      const rot = s.dir * (i % 2 ? -1 : 1) * (k + f) * (TAU / sides) - Math.PI / 2;
      g.beginPath();
      for (let v = 0; v <= sides; v++) {
        const a = rot + (v / sides) * TAU, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
        v ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.closePath();
      if (i === 0) { g.fillStyle = pick(p.palette, 0); g.globalAlpha = 1; g.fill(); }
      else { g.strokeStyle = p.ink; g.lineWidth = p.stroke; g.globalAlpha = lerp(.85, .35, i / s.n); g.stroke(); }
    }
    g.globalAlpha = 1;
  },
};
export default polygon;
