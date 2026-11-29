import { TAU, clamp, lerp, noise, pick, rng, type LoaderDef } from '../core';

interface Drop { x: number; y: number; r: number; at: number; color: string; z: number }
interface S { cycle: number; drops: Drop[] }
const T = 3.8;

function drops(p: { w: number; h: number; density: number; seed: number; palette: string[] }, cycle: number): S {
  const r = rng(p.seed * 17 + cycle * 131), n = Math.round(lerp(3, 7, p.density));
  return {
    cycle,
    drops: Array.from({ length: n }, (_, i) => {
      const a = r() * TAU, d = Math.sqrt(r()) * p.h * .2;
      return { x: p.w / 2 + Math.cos(a) * d, y: p.h / 2 + Math.sin(a) * d, r: p.h * lerp(.16, .3, r()), at: (i / n) * 1.6 + r() * .2, color: pick(p.palette, i), z: r() * 40 };
    }),
  };
}

/** drops of ink landing in water, spreading with ragged edges, overprinting where they meet */
const ink: LoaderDef<S> = {
  name: 'ink', kind: 'canvas', size: 48, still: 2.3, label: 'Loading',
  palette: ['#2E5BFF', '#6B4BD6', '#0E7C86'],
  setup: ({ p }) => drops(p, 0),
  frame(c, t) {
    const { g, p } = c;
    if (!g) return;
    const cycle = Math.floor(t / T), u = t - cycle * T;
    if (c.s.cycle !== cycle) c.s = drops(p, cycle);
    const fade = 1 - clamp((u - 3.1) / .7);
    g.globalCompositeOperation = 'multiply';
    for (const d of c.s.drops) {
      const k = clamp((u - d.at) / 1.8);
      if (k <= 0) continue;
      const grow = 1 - (1 - k) ** 3;
      g.fillStyle = d.color;
      const R = d.r * grow, a = fade * (1 - k * .4);
      g.beginPath();
      for (let i = 0; i <= 48; i++) {
        const t2 = (i / 48) * TAU, q = R * (1 + .14 * noise(Math.cos(t2) * 1.7 + d.z, Math.sin(t2) * 1.7, k * 1.3));
        const x = d.x + Math.cos(t2) * q, y = d.y + Math.sin(t2) * q;
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      const fill = g.createRadialGradient(d.x, d.y, 0, d.x, d.y, R * 1.14);
      fill.addColorStop(0, d.color);
      fill.addColorStop(.6, d.color);
      fill.addColorStop(1, d.color);
      g.globalAlpha = .28 * a;
      g.fillStyle = d.color;
      g.fill();
      g.save();
      g.clip();
      g.globalAlpha = .5 * a;
      g.lineWidth = R * .22;
      g.strokeStyle = d.color;
      g.stroke();
      g.globalAlpha = .35 * a;
      g.beginPath();
      g.arc(d.x, d.y, R * .42, 0, TAU);
      g.fillStyle = fill;
      g.fill();
      g.restore();
    }
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
  },
};
export default ink;
