import { TAU, dot, lerp, pick, type LoaderDef } from '../core';

interface B { x: number; y: number; vx: number; vy: number; r: number; a: number; w: number }
interface S { bs: B[]; t: number; ph: number }

const lead = (s: S) => [.5 + .27 * Math.sin(s.t * .9 + s.ph), .5 + .27 * Math.sin(s.t * 1.4 + s.ph * 2)] as const;

function step(s: S, dt: number) {
  s.t += dt;
  const [lx, ly] = lead(s);
  for (const b of s.bs) {
    // each one chases its own place in a loose ring round the leader, on a spring, and keeps its distance
    const a = b.a + s.t * b.w, tx = lx + Math.cos(a) * b.r, ty = ly + Math.sin(a) * b.r;
    let fx = (tx - b.x) * 9 - b.vx * 3.2, fy = (ty - b.y) * 9 - b.vy * 3.2;
    for (const o of s.bs) {
      const dx = b.x - o.x, dy = b.y - o.y, d2 = dx * dx + dy * dy;
      if (o !== b && d2 < .0025) { fx += dx / (d2 + .0004) * .05; fy += dy / (d2 + .0004) * .05; }
    }
    b.vx += fx * dt; b.vy += fy * dt;
    b.x += b.vx * dt; b.y += b.vy * dt;
  }
}

/** a tiny swarm following one bright leader, each on a spring to its own place near it */
const flock: LoaderDef<S> = {
  name: 'flock', kind: 'canvas', size: 48, still: 0, label: 'Loading',
  setup({ p, rnd }) {
    const s: S = {
      t: 0, ph: rnd() * TAU,
      bs: Array.from({ length: Math.round(lerp(14, 40, p.density)) }, () => ({ x: .5, y: .5, vx: 0, vy: 0, r: lerp(.05, .17, Math.sqrt(rnd())), a: rnd() * TAU, w: (rnd() < .5 ? -1 : 1) * lerp(.6, 1.6, rnd()) })),
    };
    for (let i = 0; i < 150; i++) step(s, 1 / 60);
    return s;
  },
  frame({ g, p, s }, _t, dt) {
    for (let left = Math.min(dt, .05); left > 1e-6; left -= 1 / 60) step(s, Math.min(left, 1 / 60));
    if (!g) return;
    const S = p.h, ox = (p.w - S) / 2, [lx, ly] = lead(s);
    g.strokeStyle = p.ink;
    g.lineWidth = Math.max(1, Math.min(S * .02, 1.5 + S * .006));
    g.lineCap = 'round';
    g.globalAlpha = .8;
    g.beginPath();
    for (const b of s.bs) {
      const v = Math.hypot(b.vx, b.vy) || 1, len = S * Math.min(.07, .02 + v * .08), x = ox + b.x * S, y = b.y * S;
      g.moveTo(x, y);
      g.lineTo(x - (b.vx / v) * len, y - (b.vy / v) * len);
    }
    g.stroke();
    g.globalAlpha = 1;
    g.fillStyle = pick(p.palette, 0);
    dot(g, ox + lx * S, ly * S, S * .045);
  },
};
export default flock;
