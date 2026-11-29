import { TAU, lerp, pick, type LoaderDef } from '../core';

interface Ring { r: number; b: number; tilt: number; w: number; ph: number; color: string }

/** three tilted orbits around a core, drawn in depth: planets behind the core pass under it */
const orbit: LoaderDef<Ring[]> = {
  name: 'orbit', kind: 'canvas', size: 48, stroke: 1 / 48, still: 1.4,
  setup({ p, rnd }) {
    const n = Math.round(lerp(2, 5, p.density));
    return Array.from({ length: n }, (_, i) => ({
      r: lerp(.2, .44, n < 2 ? 1 : i / (n - 1)),
      b: lerp(.28, .5, rnd()),
      tilt: (i / n) * Math.PI + (rnd() - .5) * .5,
      w: (TAU / lerp(1.5, 3.1, rnd())) * (i % 2 ? -1 : 1),
      ph: rnd() * TAU,
      color: pick(p.palette, i),
    }));
  },
  frame({ g, p, s }, t) {
    if (!g) return;
    const S = p.h, cx = p.w / 2, cy = p.h / 2;
    const at = (o: Ring, a: number) => {
      const x = Math.cos(a) * o.r * S, y = Math.sin(a) * o.r * o.b * S, c = Math.cos(o.tilt), sn = Math.sin(o.tilt);
      return { x: cx + x * c - y * sn, y: cy + x * sn + y * c, z: Math.sin(a) };
    };
    g.lineWidth = p.stroke;
    g.strokeStyle = p.ink;
    g.globalAlpha = .14;
    for (const o of s) {
      g.beginPath();
      g.ellipse(cx, cy, o.r * S, o.r * o.b * S, o.tilt, 0, TAU);
      g.stroke();
    }
    const body = (o: Ring, front: boolean) => {
      const a = o.ph + t * o.w;
      for (let k = 22; k >= 0; k--) {
        const q = at(o, a - Math.sign(o.w) * k * .045);
        if ((q.z > 0) !== front) continue;
        const depth = .78 + .22 * q.z, f = 1 - k / 23;
        g.globalAlpha = k ? f * f * .5 : 1;
        g.fillStyle = o.color;
        g.beginPath();
        g.arc(q.x, q.y, S * (k ? .03 * f : .05) * depth, 0, TAU);
        g.fill();
      }
    };
    for (const o of s) body(o, false);
    g.globalAlpha = 1;
    g.fillStyle = p.ink;
    g.beginPath();
    g.arc(cx, cy, S * .085, 0, TAU);
    g.fill();
    for (const o of s) body(o, true);
    g.globalAlpha = 1;
  },
};
export default orbit;
