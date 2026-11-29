import { TAU, lerp, mix, pick, type LoaderDef } from '../core';

interface S { n: number; v: number }

/** a dial of ticks with a comet of light running round it, faster mid-lap; with `progress` it fills the dial */
const ticks: LoaderDef<S> = {
  name: 'ticks', kind: 'canvas', size: 48, stroke: 1 / 28, easing: 'smooth', still: .6, label: 'Loading',
  palette: ['#2E5BFF', '#6B4BD6'],
  setup: ({ p }) => ({ n: Math.round(lerp(24, 64, p.density)), v: 0 }),
  frame({ g, p, s }, t, dt) {
    if (!g) return;
    const S = p.h, cx = p.w / 2, cy = S / 2, r0 = S * .3, r1 = S * .43, lap = 1.5;
    const k = Math.floor(t / lap), head = (k + p.ease((t - k * lap) / lap)) * TAU;
    const a0 = pick(p.palette, 0), a1 = pick(p.palette, 1);
    if (p.progress != null) s.v = dt ? s.v + (p.progress - s.v) * (1 - Math.exp(-dt * 6)) : p.progress;
    g.lineCap = 'round';
    g.lineWidth = p.stroke;
    for (let i = 0; i < s.n; i++) {
      const a = (i / s.n) * TAU - Math.PI / 2;
      let lit: number;
      if (p.progress != null) lit = i / s.n < s.v ? 1 : 0;
      else { const d = (((head - (i / s.n) * TAU) % TAU) + TAU) % TAU; lit = Math.exp(-d / 1.1); }
      const ext = r1 + S * .045 * lit;
      g.strokeStyle = lit > .04 ? mix(a1, a0, lit) : p.ink;
      g.globalAlpha = lit > .04 ? lerp(.3, 1, lit) : .16;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      g.lineTo(cx + Math.cos(a) * ext, cy + Math.sin(a) * ext);
      g.stroke();
    }
    g.globalAlpha = 1;
  },
};
export default ticks;
