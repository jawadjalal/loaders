import { clamp, lerp, pick, rng, rr, type LoaderDef } from '../core';

interface Node { x: number; y: number; parent: number; depth: number }
interface S { cycle: number; nodes: Node[]; route: Set<number> }
const T = 3.6;

function grow(p: { w: number; h: number; density: number; seed: number }, cycle: number): S {
  const r = rng(p.seed * 31 + cycle * 977), nodes: Node[] = [{ x: p.w * .14, y: p.h * .5, parent: -1, depth: 0 }];
  const kids = Math.round(lerp(2, 3, p.density));
  for (let d = 1; d <= 2; d++) {
    const level = nodes.filter(n => n.depth === d - 1), list: number[] = [];
    for (const n of level) {
      const c = d === 1 ? kids : 1 + Math.floor(r() * (1 + p.density * 2));
      for (let k = 0; k < c; k++) list.push(nodes.indexOf(n));
    }
    list.forEach((parent, k) => nodes.push({ x: p.w * (d === 1 ? .46 : .82), y: p.h * lerp(.16, .84, list.length < 2 ? .5 : k / (list.length - 1)), parent, depth: d }));
  }
  const leaves = nodes.map((n, i) => (n.depth === 2 ? i : -1)).filter(i => i >= 0);
  const route = new Set<number>();
  for (let i = leaves[Math.floor(r() * leaves.length)] ?? 0; i >= 0; i = nodes[i]?.parent ?? -1) route.add(i);
  return { cycle, nodes, route };
}

/** a tree grows its options left to right, then lights one route through it */
const planning: LoaderDef<S> = {
  name: 'planning', kind: 'canvas', size: 48, aspect: 1.2, stroke: 1 / 36, still: 2.4, label: 'Planning',
  setup: ({ p }) => grow(p, 0),
  frame(c, t) {
    const { g, p } = c;
    if (!g) return;
    const cycle = Math.floor(t / T), u = t - cycle * T;
    if (c.s.cycle !== cycle) c.s = grow(p, cycle);
    const { nodes, route } = c.s, accent = pick(p.palette, 0), out = 1 - clamp((u - 3.15) / .45), pickK = p.ease(clamp((u - 1.45) / .8));
    g.lineCap = 'round';
    nodes.forEach((n, i) => {
      const par = nodes[n.parent], k = p.ease(clamp((u - (n.depth - 1) * .55) / .6)), on = route.has(i);
      if (par && k > 0) {
        const mx = (par.x + n.x) / 2, steps = 18;
        const bez = (q: number) => {
          const a = 1 - q;
          return [a * a * a * par.x + 3 * a * a * q * mx + 3 * a * q * q * mx + q * q * q * n.x, a * a * a * par.y + 3 * a * a * q * par.y + 3 * a * q * q * n.y + q * q * q * n.y] as const;
        };
        const line = (to: number, color: string, w: number, alpha: number) => {
          g.strokeStyle = color; g.lineWidth = w; g.globalAlpha = alpha * out;
          g.beginPath();
          for (let s = 0; s <= steps; s++) { const [x, y] = bez((s / steps) * to); s ? g.lineTo(x, y) : g.moveTo(x, y); }
          g.stroke();
        };
        line(k, p.ink, p.stroke, on ? .3 : lerp(.3, .1, pickK));
        if (on && pickK > 0) line(clamp(pickK * 3 - (n.depth - 1) * 1.2, 0, 1), accent, p.stroke * 1.8, 1);
      }
      const pop = n.depth ? clamp((u - (n.depth - 1) * .55 - .5) / .18) : clamp(u / .2), z = p.h * .07 * p.ease(pop);
      if (z <= 0) return;
      const lit = on && pickK >= Math.min(1, (n.depth + .2) / 2.2);
      g.fillStyle = lit ? accent : p.ink;
      g.globalAlpha = (lit ? 1 : on || !pickK ? .75 : lerp(.75, .25, pickK)) * out;
      rr(g, n.x - z / 2, n.y - z / 2, z, z, z * .22);
      g.fill();
    });
    g.globalAlpha = 1;
  },
};
export default planning;
