import { TAU, clamp, fract, lerp, pick, type LoaderDef } from '../core';

const NS = 'http://www.w3.org/2000/svg';
let uid = 0;
interface S { back: SVGPathElement; front: SVGPathElement; rim: SVGPathElement; bubbles: SVGCircleElement[]; level: number; last: number; vel: number }

const squircle = (cx: number, cy: number, r: number) => {
  let d = '';
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * TAU, c = Math.cos(a), s = Math.sin(a);
    d += `${i ? 'L' : 'M'}${(cx + Math.sign(c) * Math.abs(c) ** .5 * r).toFixed(2)} ${(cy + Math.sign(s) * Math.abs(s) ** .5 * r).toFixed(2)}`;
  }
  return d + 'Z';
};

/** a squircle vessel filling, sloshing and draining; with `progress` it fills to that level */
const liquid: LoaderDef<S> = {
  name: 'liquid', kind: 'dom', size: 48, stroke: 1 / 30, still: 1.9, label: 'Loading',
  setup({ el, p }) {
    const id = `cl-liquid-${++uid}`, S = p.h, cx = p.w / 2, cy = S / 2, r = S * .38;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${p.w} ${S}`);
    svg.setAttribute('width', String(p.w));
    svg.setAttribute('height', String(S));
    svg.innerHTML = `<defs><clipPath id="${id}"><path d="${squircle(cx, cy, r - p.stroke / 2)}"/></clipPath></defs><g clip-path="url(#${id})"><path/><path/></g><path fill="none" stroke="currentColor"/>`;
    const [back, front] = Array.from(svg.querySelectorAll('g path')) as SVGPathElement[];
    const rim = svg.lastElementChild as SVGPathElement;
    rim.setAttribute('d', squircle(cx, cy, r));
    rim.setAttribute('stroke-width', String(p.stroke));
    const g = svg.querySelector('g') as SVGGElement;
    const bubbles = [0, 1, 2].map(() => { const c = document.createElementNS(NS, 'circle'); g.appendChild(c); return c; });
    el.appendChild(svg);
    return { back: back as SVGPathElement, front: front as SVGPathElement, rim, bubbles, level: .1, last: .1, vel: 0 };
  },
  frame({ p, s }, t, dt) {
    const S = p.h, top = S * .12, bottom = S * .88, accent = pick(p.palette, 0);
    let level: number;
    if (p.progress != null) { s.level = dt ? s.level + (p.progress - s.level) * (1 - Math.exp(-dt * 5)) : p.progress; level = s.level; }
    else {
      const u = t % 4.2;
      level = u < 2.6 ? lerp(.08, .86, p.ease(u / 2.6)) : u < 3 ? .86 : lerp(.86, .08, p.ease(clamp((u - 3) / 1.2)));
    }
    if (dt) { s.vel = lerp(s.vel, Math.abs(level - s.last) / dt, .1); s.last = level; }
    const y = lerp(bottom, top, level), amp = S * (.018 + clamp(s.vel) * .05);
    const wave = (ph: number, a: number) => {
      let d = `M0 ${S}`;
      for (let i = 0; i <= 24; i++) {
        const x = (i / 24) * p.w;
        d += `L${x.toFixed(2)} ${(y + Math.sin(x / S * 7 + t * 3.1 + ph) * a + Math.sin(x / S * 13 - t * 2.3 + ph) * a * .4).toFixed(2)}`;
      }
      return d + `L${p.w} ${S}Z`;
    };
    s.back.setAttribute('d', wave(2.1, amp * 1.2));
    s.back.setAttribute('fill', accent);
    s.back.setAttribute('opacity', '.4');
    s.front.setAttribute('d', wave(0, amp));
    s.front.setAttribute('fill', accent);
    s.rim.setAttribute('stroke-opacity', '.85');
    s.bubbles.forEach((b, i) => {
      const k = fract(t * .45 + i / 3), by = lerp(bottom, y, k);
      b.setAttribute('cx', (p.w / 2 + Math.sin(i * 2.4 + t * 2) * S * .1 + (i - 1) * S * .12).toFixed(2));
      b.setAttribute('cy', by.toFixed(2));
      b.setAttribute('r', (S * .022 * (.6 + k * .6)).toFixed(2));
      b.setAttribute('fill', '#fff');
      b.setAttribute('opacity', (level > .15 ? .55 * (1 - k * k) : 0).toFixed(2));
    });
  },
};
export default liquid;
