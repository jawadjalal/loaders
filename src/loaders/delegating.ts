import { TAU, clamp, dot, lerp, pick, rr, type LoaderDef } from '../core';

interface S { n: number; rot: number }
const T = 2.8;

/** work fans out from the lead to a ring of agents, each works, then reports back */
const delegating: LoaderDef<S> = {
  name: 'delegating', kind: 'canvas', size: 48, stroke: 1 / 36, still: 1.15, label: 'Delegating',
  palette: ['#0E7C86', '#2E5BFF', '#1E8A4C', '#6B4BD6', '#C2410C', '#A63A9C', '#C98A0B', '#8A6A12'],
  setup: ({ p, rnd }) => ({ n: Math.round(lerp(4, 8, p.density)), rot: rnd() * TAU }),
  frame({ g, p, s }, t) {
    if (!g) return;
    const S = p.h, cx = p.w / 2, cy = S / 2, R = S * .36, u = t % T;
    let flash = 0;
    g.lineWidth = p.stroke;
    for (let i = 0; i < s.n; i++) {
      const a = s.rot + (i / s.n) * TAU + Math.sin(t * .4) * .05, ax = cx + Math.cos(a) * R, ay = cy + Math.sin(a) * R;
      const color = pick(p.palette, i), t0 = i * (.5 / s.n);
      const go = clamp((u - t0) / .5), work = clamp((u - t0 - .5) / .75), back = clamp((u - t0 - 1.3) / .5);
      const bend = (q: number, from: number) => {
        const k = from ? 1 - q : q, side = (from ? -1 : 1) * R * .35;
        return [lerp(cx, ax, k) + Math.cos(a + Math.PI / 2) * side * Math.sin(k * Math.PI), lerp(cy, ay, k) + Math.sin(a + Math.PI / 2) * side * Math.sin(k * Math.PI)] as const;
      };
      g.fillStyle = color;
      if (go > 0 && go < 1) { const [x, y] = bend(p.ease(go), 0); g.globalAlpha = 1; dot(g, x, y, S * .026); }
      if (back > 0 && back < 1) { const [x, y] = bend(p.ease(back), 1); g.globalAlpha = 1; dot(g, x, y, S * .026); }
      if (back >= 1) flash = Math.max(flash, 1 - clamp((u - t0 - 1.8) / .4));
      const busy = go >= 1 && back <= 0;
      g.globalAlpha = busy ? 1 : .28;
      dot(g, ax, ay, S * (busy ? .05 : .04));
      if (busy) {
        g.strokeStyle = color; g.globalAlpha = .9;
        g.beginPath();
        g.arc(ax, ay, S * .085, -Math.PI / 2, -Math.PI / 2 + TAU * p.ease(work));
        g.stroke();
      }
    }
    const z = S * (.13 + .02 * flash);
    g.globalAlpha = 1;
    g.fillStyle = p.ink;
    rr(g, cx - z / 2, cy - z / 2, z, z, z * .28);
    g.fill();
  },
};
export default delegating;
