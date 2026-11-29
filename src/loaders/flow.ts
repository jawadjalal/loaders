import { TAU, lerp, noise, pick, type LoaderDef } from '../core';

const LEN = 12;
interface P { x: Float32Array; y: Float32Array; life: number; hot: boolean }
interface S { ps: P[]; z: number; rnd: () => number; t: number }

function spawn(q: P, rnd: () => number) {
  const a = rnd() * TAU, r = Math.sqrt(rnd()) * .44;
  q.x.fill(.5 + Math.cos(a) * r);
  q.y.fill(.5 + Math.sin(a) * r);
  q.life = 1.5 + rnd() * 3;
}
function step(s: S, dt: number) {
  s.t += dt;
  for (const q of s.ps) {
    q.x.copyWithin(1, 0);
    q.y.copyWithin(1, 0);
    const x = q.x[0] ?? .5, y = q.y[0] ?? .5, a = noise(x * 2.4, y * 2.4, s.z + s.t * .22) * TAU * 1.2 + s.t * .3;
    q.x[0] = x + Math.cos(a) * dt * .2;
    q.y[0] = y + Math.sin(a) * dt * .2;
    q.life -= dt;
    if (q.life < 0 || Math.hypot((q.x[0] ?? 0) - .5, (q.y[0] ?? 0) - .5) > .46) spawn(q, s.rnd);
  }
}

/** particles riding a slowly turning current, with fading tails */
const flow: LoaderDef<S> = {
  name: 'flow', kind: 'canvas', size: 48, stroke: 1 / 36, still: 0, label: 'Loading',
  setup({ p, rnd }) {
    const ps = Array.from({ length: Math.round(lerp(30, 110, p.density)) }, (_, i) => {
      const q: P = { x: new Float32Array(LEN), y: new Float32Array(LEN), life: 0, hot: i % 7 === 0 };
      spawn(q, rnd);
      q.life *= rnd();
      return q;
    });
    const s: S = { ps, z: rnd() * 50, rnd, t: 0 };
    for (let i = 0; i < 60; i++) step(s, 1 / 60);
    return s;
  },
  frame({ g, p, s }, _t, dt) {
    if (dt) step(s, Math.min(dt, .05));
    if (!g) return;
    const S = p.h, ox = (p.w - S) / 2;
    g.lineWidth = p.stroke;
    g.lineCap = 'round';
    for (const hot of [false, true]) {
      g.strokeStyle = hot ? pick(p.palette, 0) : p.ink;
      for (let k = 0; k < LEN - 1; k++) {
        g.globalAlpha = (1 - k / (LEN - 1)) * (hot ? 1 : .55);
        g.beginPath();
        for (const q of s.ps) {
          if (q.hot !== hot) continue;
          const x0 = q.x[k] ?? 0, y0 = q.y[k] ?? 0, x1 = q.x[k + 1] ?? 0, y1 = q.y[k + 1] ?? 0;
          if (Math.abs(x0 - x1) + Math.abs(y0 - y1) > .1) continue;
          g.moveTo(ox + x0 * S, y0 * S);
          g.lineTo(ox + x1 * S, y1 * S);
        }
        g.stroke();
      }
    }
    g.globalAlpha = 1;
  },
};
export default flow;
