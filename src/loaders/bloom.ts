import { dot, lerp, pick, type LoaderDef } from '../core';

interface S { n: number; arm: number }
const GOLD = Math.PI * (3 - Math.sqrt(5));

/** a sunflower of dots; a spiral arm of light winds outward while a pulse breathes through it */
const bloom: LoaderDef<S> = {
  name: 'bloom', kind: 'canvas', size: 48, still: .7, label: 'Loading',
  setup: ({ p, rnd }) => ({ n: Math.round(lerp(70, 240, p.density)), arm: rnd() < .5 ? 13 : 21 }),
  frame({ g, p, s }, t) {
    if (!g) return;
    const S = p.h, cx = p.w / 2, cy = S / 2, c = (S * .45) / Math.sqrt(s.n), rot = t * .25, head = Math.floor(t * 9);
    const accent = pick(p.palette, 0);
    for (let i = 1; i < s.n; i++) {
      const r = c * Math.sqrt(i), a = i * GOLD + rot, w = .5 + .5 * Math.sin(Math.sqrt(i) * 1.15 - t * 3.4);
      const lit = (i + head) % s.arm === 0, size = c * (lit ? .42 : lerp(.12, .3, w)) * (.6 + .4 * (i / s.n));
      g.fillStyle = lit ? accent : p.ink;
      g.globalAlpha = lit ? 1 : lerp(.18, .6, w);
      dot(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r, size);
    }
    g.globalAlpha = 1;
  },
};
export default bloom;
