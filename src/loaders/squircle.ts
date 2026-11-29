import { TAU, clamp, mix, pick, type LoaderDef } from '../core';

const NS = 'http://www.w3.org/2000/svg', SAMPLES = 96;
// superformula keys: m, n1, n2, n3
const KEYS: [number, number, number, number][] = [[4, 2, 2, 2], [4, 5, 5, 5], [6, 3.2, 6, 6], [4, 5, 5, 5], [3, 4.5, 7, 7], [4, 2, 2, 2]];
interface S { path: SVGPathElement; shapes: Float32Array[] }

function shape([m, n1, n2, n3]: [number, number, number, number]) {
  const r = new Float32Array(SAMPLES);
  let max = 0;
  for (let i = 0; i < SAMPLES; i++) {
    const a = (i / SAMPLES) * TAU, v = (Math.abs(Math.cos((m * a) / 4)) ** n2 + Math.abs(Math.sin((m * a) / 4)) ** n3) ** (-1 / n1);
    r[i] = v; max = Math.max(max, v);
  }
  return r.map(v => v / max);
}

/** one shape morphing through circle, squircle, flower and a soft triangle, turning as it changes */
const squircle: LoaderDef<S> = {
  name: 'squircle', kind: 'dom', size: 48, easing: 'spring', still: .9, label: 'Loading',
  palette: ['#2E5BFF', '#6B4BD6', '#C2410C', '#1E8A4C'],
  setup({ el, p }) {
    const svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
    svg.setAttribute('viewBox', `0 0 ${p.w} ${p.h}`);
    svg.setAttribute('width', String(p.w));
    svg.setAttribute('height', String(p.h));
    svg.appendChild(path);
    el.appendChild(svg);
    return { path, shapes: KEYS.map(shape) };
  },
  frame({ p, s }, t) {
    const seg = 1.1, n = KEYS.length - 1, u = t % (seg * n), k = Math.floor(u / seg), f = p.ease(clamp((u - k * seg) / (seg * .7)));
    const a = s.shapes[k], b = s.shapes[k + 1];
    if (!a || !b) return;
    const R = p.h * .4, cx = p.w / 2, cy = p.h / 2, rot = t * .5 + (k + f) * (TAU / 8);
    let d = '';
    for (let i = 0; i < SAMPLES; i++) {
      const ang = (i / SAMPLES) * TAU, r = R * ((a[i] ?? 1) + ((b[i] ?? 1) - (a[i] ?? 1)) * f);
      d += `${i ? 'L' : 'M'}${(cx + Math.cos(ang + rot) * r).toFixed(2)} ${(cy + Math.sin(ang + rot) * r).toFixed(2)}`;
    }
    s.path.setAttribute('d', d + 'Z');
    s.path.setAttribute('fill', mix(pick(p.palette, k), pick(p.palette, k + 1), clamp(f)));
  },
};
export default squircle;
