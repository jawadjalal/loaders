import { clamp, lerp, type LoaderDef } from '../core';

interface S { eyes: SVGRectElement[]; keys: [number, number, number][]; blinks: number[]; total: number }
const NS = 'http://www.w3.org/2000/svg';

/** two eyes glance around, blink, then settle on you and wait */
const waiting: LoaderDef<S> = {
  name: 'waiting', kind: 'dom', size: 48, easing: 'snap', still: 4.2, label: 'Waiting on you',
  setup({ el, p, rnd }) {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${p.w} ${p.h}`);
    svg.setAttribute('width', String(p.w));
    svg.setAttribute('height', String(p.h));
    svg.style.overflow = 'visible';
    const eyes = [0, 1].map(() => { const r = document.createElementNS(NS, 'rect'); r.setAttribute('fill', 'currentColor'); svg.appendChild(r); return r; });
    el.appendChild(svg);
    const side = rnd() < .5 ? -1 : 1;
    // [time, gaze x, gaze y] in -1..1; the last key looks straight at you and holds
    const keys: [number, number, number][] = [[0, 0, 0], [.5, side, .1], [1.3, -side, .25], [2.1, -side * .4, -.7], [2.9, 0, 0], [5.2, 0, 0]];
    return { eyes, keys, blinks: [1.9, 4.5 + rnd() * .3], total: 5.2 };
  },
  frame({ p, s }, t) {
    const u = t % s.total, S = p.h;
    let i = 0;
    while (i < s.keys.length - 2 && (s.keys[i + 1]?.[0] ?? 0) <= u) i++;
    const a = s.keys[i] ?? [0, 0, 0], b = s.keys[i - 1] ?? a, k = p.ease(clamp((u - a[0]) / .28));
    const gx = lerp(b[1], a[1], k), gy = lerp(b[2], a[2], k);
    let lid = 1;
    for (const at of s.blinks) { const d = Math.abs(u - at); if (d < .09) lid = Math.min(lid, .12 + d / .09 * .88); }
    const near = i >= s.keys.length - 2 ? 1 + .06 * clamp((u - (s.keys[s.keys.length - 2]?.[0] ?? 0)) / .3) : 1;
    const w = S * .17 * near, h = S * .34 * near * lid;
    s.eyes.forEach((e, n) => {
      const x = p.w / 2 + (n ? 1 : -1) * S * .15 + gx * S * .1 - w / 2, y = S / 2 + gy * S * .09 - h / 2;
      e.setAttribute('x', x.toFixed(2));
      e.setAttribute('y', y.toFixed(2));
      e.setAttribute('width', w.toFixed(2));
      e.setAttribute('height', h.toFixed(2));
      e.setAttribute('rx', (w / 2).toFixed(2));
    });
  },
};
export default waiting;
