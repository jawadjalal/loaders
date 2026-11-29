import { clamp, lerp, pick, type LoaderDef } from '../core';

interface S { cols: HTMLSpanElement[]; strips: HTMLSpanElement[]; suffix: HTMLSpanElement; v: number; goal: number; bursts: number[] }
const MONO = 'var(--captain-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace)';
const N = 4, T = 4.6;

/** odometer digits rolling up in bursts; with `progress` it rolls to the percentage */
const counter: LoaderDef<S> = {
  name: 'counter', kind: 'dom', text: true, size: 32, easing: 'out', still: 3.4, label: 'Counting',
  setup({ el, p, rnd }) {
    el.style.cssText += `;font-family:${MONO};font-variant-numeric:tabular-nums;white-space:pre;display:inline-flex;align-items:baseline`;
    const cols: HTMLSpanElement[] = [], strips: HTMLSpanElement[] = [];
    for (let i = 0; i < N; i++) {
      const c = el.appendChild(document.createElement('span')), s = c.appendChild(document.createElement('span'));
      c.style.cssText = 'display:inline-block;height:1em;overflow:hidden;line-height:1;vertical-align:bottom';
      s.style.cssText = 'display:block;white-space:pre';
      s.textContent = '0\n1\n2\n3\n4\n5\n6\n7\n8\n9\n0';
      cols.push(c); strips.push(s);
    }
    const suffix = el.appendChild(document.createElement('span'));
    suffix.style.cssText = 'margin-left:.3em;opacity:.55';
    const bursts = [0, .18, .4, .55, .78, 1].map((x, i, a) => (i && i < a.length - 1 ? clamp(x + (rnd() - .5) * .12) : x));
    return { cols, strips, suffix, v: 0, goal: Math.floor(lerp(1200, 9800, rnd())), bursts };
  },
  frame({ p, s }, t, dt) {
    let v: number, busy: number;
    if (p.progress != null) {
      const goal = p.progress * 100;
      s.v = dt ? s.v + (goal - s.v) * (1 - Math.exp(-dt * 7)) : s.v || goal;
      v = s.v; busy = clamp(Math.abs(goal - v) / 4);
    } else {
      const u = t % T, k = Math.min(4, Math.floor(u / .62)), f = p.ease(clamp((u - k * .62) / .5));
      const a = s.bursts[k] ?? 0, b = s.bursts[k + 1] ?? 1;
      v = u > 3.9 ? s.goal * (1 - p.ease(clamp((u - 3.9) / .6))) : s.goal * lerp(a, b, f);
      busy = u > 3.9 ? 1 : 1 - clamp((u - k * .62) / .62);
    }
    const lead = Math.floor(Math.log10(Math.max(1, v))) + 1;
    s.strips.forEach((st, i) => {
      const place = N - 1 - i, q = v / 10 ** place;
      let pos = q % 10;
      if (place) {
        const lower = (v / 10 ** (place - 1)) % 10;
        pos = Math.floor(q) % 10 + (lower > 9 ? lower - 9 : 0);
      }
      st.style.transform = `translateY(${(-pos).toFixed(3)}em)`;
      const c = s.cols[i];
      if (c) {
        c.style.opacity = place >= lead ? '.28' : '1';
        c.style.color = place === 0 && busy > .05 ? pick(p.palette, 0) : '';
      }
    });
    const sfx = p.progress != null ? '%' : p.words.length && p.words[0] !== p.label ? p.words[0] ?? '' : '';
    if (s.suffix.textContent !== sfx) s.suffix.textContent = sfx;
    s.suffix.style.marginLeft = sfx === '%' ? '.05em' : '.3em';
  },
};
export default counter;
