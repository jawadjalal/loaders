import { dot, lerp, pick, type LoaderDef } from '../core';

interface S { n: number; ph: number }

/** two halftone screens at print angles, each lit by its own moving light, overprinted */
const halftone: LoaderDef<S> = {
  name: 'halftone', kind: 'canvas', size: 48, still: 1.6, label: 'Loading',
  palette: ['#2E5BFF', '#FF5A1F'],
  setup: ({ p, rnd }) => ({ n: Math.round(lerp(9, 17, p.density)), ph: rnd() * 6.28 }),
  frame({ g, p, s }, t) {
    if (!g) return;
    const S = p.h, cx = p.w / 2, cy = S / 2, cell = S / s.n;
    [.26, 1.31].forEach((ang, layer) => {
      const lx = cx + S * .2 * Math.cos(t * (layer ? -.9 : .7) + s.ph + layer * 2.4), ly = cy + S * .2 * Math.sin(t * (layer ? .8 : -1.1) + s.ph + layer * 2.4);
      const c = Math.cos(ang), sn = Math.sin(ang), R = s.n * .75;
      g.fillStyle = pick(p.palette, layer);
      g.globalCompositeOperation = layer ? 'multiply' : 'source-over';
      for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) {
        const x = cx + (u * c - v * sn) * cell, y = cy + (u * sn + v * c) * cell, r = Math.hypot(x - cx, y - cy) / (S * .46);
        if (r > 1) continue;
        const light = Math.exp(-((Math.hypot(x - lx, y - ly) / (S * .26)) ** 2)), edge = 1 - r * r;
        dot(g, x, y, cell * .56 * Math.sqrt(lerp(.04, 1, light) * edge));
      }
    });
    g.globalCompositeOperation = 'source-over';
  },
};
export default halftone;
