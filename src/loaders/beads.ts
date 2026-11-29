import { TAU, clamp, mix, pick, type LoaderDef } from '../core';

interface S { fills: { base: string; hi: string; lo: string }[] }
const P = 1.05;

/** three glass beads bouncing in turn, squashing as they land, with shadows on the floor */
const beads: LoaderDef<S> = {
  name: 'beads', kind: 'canvas', size: 48, aspect: 1.4, easing: 'spring', still: .45, label: 'Loading',
  palette: ['#2E5BFF', '#1E8A4C', '#C2410C'],
  setup: ({ p }) => ({ fills: [0, 1, 2].map(i => { const c = pick(p.palette, i); return { base: c, hi: mix(c, '#ffffff', .62), lo: mix(c, '#000000', .35) }; }) }),
  frame({ g, p, s }, t) {
    if (!g) return;
    const S = p.h, floor = S * .8, R = S * .11, H = S * .48;
    s.fills.forEach((f, i) => {
      const u = ((t + i * P / 5) % P) / P, h = 4 * u * (1 - u);
      const since = Math.min(u, 1 - u) * P, sq = (1 - p.ease(clamp(since / .16))) * .3;
      const x = p.w * (.26 + i * .24), sy = 1 - sq, sx = 1 + sq * .8, y = floor - R * sy - h * H;
      g.globalAlpha = .16 * (1 - h * .6);
      g.fillStyle = p.ink;
      g.beginPath();
      g.ellipse(x, floor + R * .12, R * (1.05 - h * .45) * sx, R * .22 * (1 - h * .5), 0, 0, TAU);
      g.fill();
      g.globalAlpha = 1;
      g.save();
      g.translate(x, y);
      g.scale(sx, sy);
      const body = g.createRadialGradient(-R * .35, -R * .4, R * .1, 0, 0, R);
      body.addColorStop(0, f.hi);
      body.addColorStop(.55, f.base);
      body.addColorStop(1, f.lo);
      g.fillStyle = body;
      g.beginPath();
      g.arc(0, 0, R, 0, TAU);
      g.fill();
      g.fillStyle = '#fff';
      g.globalAlpha = .85;
      g.beginPath();
      g.ellipse(-R * .36, -R * .44, R * .26, R * .15, -.6, 0, TAU);
      g.fill();
      g.globalAlpha = .35;
      g.beginPath();
      g.arc(0, 0, R * .78, .2, 1.3);
      g.lineWidth = R * .1;
      g.strokeStyle = '#fff';
      g.lineCap = 'round';
      g.stroke();
      g.restore();
      g.globalAlpha = 1;
    });
  },
};
export default beads;
