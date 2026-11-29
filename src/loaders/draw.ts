import { TAU, clamp, dot, pick, type LoaderDef } from '../core';

interface S { pts: Float32Array; n: number }
const CURVES: [number, number][] = [[3, 2], [5, 4], [3, 4], [5, 6], [1, 2]];

/** a line drawing itself along a seeded Lissajous knot, then letting go from the tail; with `progress` it draws to that point */
const draw: LoaderDef<S> = {
  name: 'draw', kind: 'canvas', size: 48, stroke: 1 / 18, easing: 'smooth', still: 1.05, label: 'Loading',
  setup({ p, rnd }) {
    const [a, b] = pick(CURVES, Math.floor(rnd() * CURVES.length)), ph = rnd() * Math.PI, n = 360, pts = new Float32Array(n * 2 + 2);
    for (let i = 0; i <= n; i++) {
      const u = (i / n) * TAU;
      pts[i * 2] = p.w / 2 + Math.sin(a * u + ph) * p.h * .38;
      pts[i * 2 + 1] = p.h / 2 + Math.sin(b * u) * p.h * .38;
    }
    return { pts, n };
  },
  frame({ g, p, s }, t) {
    if (!g) return;
    let head: number, tail: number;
    if (p.progress != null) { head = p.progress; tail = 0; }
    else {
      const u = t % 2.6;
      head = p.ease(clamp(u / 1.25));
      tail = p.ease(clamp((u - 1.45) / 1.05));
    }
    const i0 = Math.floor(tail * s.n), i1 = Math.ceil(head * s.n), accent = pick(p.palette, 0);
    g.strokeStyle = p.ink;
    g.globalAlpha = .08;
    g.lineWidth = p.stroke;
    g.lineCap = g.lineJoin = 'round';
    const path = (a: number, b: number) => {
      g.beginPath();
      for (let i = a; i <= b; i++) { const x = s.pts[i * 2] ?? 0, y = s.pts[i * 2 + 1] ?? 0; i === a ? g.moveTo(x, y) : g.lineTo(x, y); }
      g.stroke();
    };
    path(0, s.n);
    if (i1 > i0) {
      g.globalAlpha = 1;
      g.strokeStyle = accent;
      path(i0, i1);
      g.fillStyle = accent;
      dot(g, s.pts[i1 * 2] ?? 0, s.pts[i1 * 2 + 1] ?? 0, p.stroke * 1.1);
    }
    g.globalAlpha = 1;
  },
};
export default draw;
