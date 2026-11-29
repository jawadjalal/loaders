import { lerp, pick, type LoaderDef } from '../core';

interface S { spans: HTMLSpanElement[] }

/** a wave passes through the letters one at a time: each lifts and brightens as it goes by (no gradient text) */
const shimmer: LoaderDef<S> = {
  name: 'shimmer', kind: 'dom', text: true, size: 32, still: .55, label: 'Thinking',
  setup({ el, p }) {
    el.style.whiteSpace = 'pre';
    const word = pick(p.words, 0);
    return { spans: Array.from(word, ch => { const s = el.appendChild(document.createElement('span')); s.textContent = ch; s.style.display = 'inline-block'; return s; }) };
  },
  frame({ p, s }, t) {
    const n = s.spans.length, band = lerp(1.2, 4.5, p.density), cycle = 1.1 + n * .045;
    const x = p.ease(Math.min(1, (t % (cycle + .5)) / cycle)) * (n + band * 2) - band;
    s.spans.forEach((sp, i) => {
      const k = Math.exp(-(((i - x) / band) ** 2) * 2.2);
      sp.style.opacity = (.34 + .66 * k).toFixed(3);
      sp.style.transform = `translateY(${(-.07 * k).toFixed(3)}em)`;
    });
  },
};
export default shimmer;
