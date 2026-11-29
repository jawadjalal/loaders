import { EASE, clamp, pick, type LoaderDef } from '../core';

interface S { v: number }
const P = 1.4, HOP = .34;

/** an indeterminate bar that moves like an inchworm: the head reaches, the tail catches up, the body humps */
const inchworm: LoaderDef<S> = {
  name: 'inchworm', kind: 'canvas', size: 20, aspect: 7, still: .55, label: 'Loading',
  setup: () => ({ v: 0 }),
  frame({ g, p, s }, t, dt) {
    if (!g) return;
    const W = p.w, H = p.h, th = Math.max(2, H * .26), y = H * .62, x0 = th, x1 = W - th, L = x1 - x0;
    g.lineCap = 'round';
    g.lineWidth = th;
    g.strokeStyle = p.ink;
    g.globalAlpha = .12;
    g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
    g.globalAlpha = 1;
    g.strokeStyle = pick(p.palette, 0);
    if (p.progress != null) {
      s.v = dt ? s.v + (p.progress - s.v) * (1 - Math.exp(-dt * 6)) : p.progress;
      g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + L * s.v, y); g.stroke();
      return;
    }
    const k = Math.floor(t / P), u = (t - k * P) / P;
    const head = k * HOP + HOP * p.ease(clamp(u / .55)) + .12, tail = k * HOP + HOP * EASE.smooth(clamp((u - .3) / .6));
    const hump = (1 - clamp((head - tail - .12) / HOP)) * H * .4;
    const seg = (a: number, b: number) => {
      const len = 1.12, A = ((a % len) + len) % len - .12, B = A + (b - a);
      const px = (q: number) => x0 + clamp(q, 0, 1) * L;
      if (B <= 0 || A >= 1) return;
      const xa = px(A), xb = px(B), mid = (xa + xb) / 2;
      g.beginPath();
      g.moveTo(xa, y);
      g.quadraticCurveTo(mid, y - hump * 2 * ((xb - xa) / Math.max(1, (b - a) * L)), xb, y);
      g.stroke();
    };
    seg(tail, head);
  },
};
export default inchworm;
