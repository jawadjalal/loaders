import { clamp, lerp, pick, type LoaderDef } from '../core';

interface S { spans: HTMLSpanElement[]; perms: number[][] }
const MONO = 'var(--captain-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace)';
const STEP = .62, HOLD = 1.1;

/** the word shuffles its letters, three times, then every letter finds its way home */
const anagram: LoaderDef<S> = {
  name: 'anagram', kind: 'dom', text: true, size: 32, easing: 'spring', still: .2, label: 'Rearranging',
  setup({ el, p, rnd }) {
    const word = pick(p.words, 0), n = word.length;
    el.style.cssText += `;font-family:${MONO};position:relative;display:inline-block;width:${n}ch;height:1em;white-space:pre`;
    const spans = Array.from(word, ch => {
      const s = el.appendChild(document.createElement('span'));
      s.textContent = ch;
      s.style.cssText = 'position:absolute;left:0;top:0;width:1ch;text-align:center';
      return s;
    });
    const id = Array.from(word, (_, i) => i), perms = [id];
    for (let k = 0; k < 3; k++) {
      const q = id.slice();
      for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [q[i], q[j]] = [q[j] ?? 0, q[i] ?? 0]; }
      perms.push(q);
    }
    perms.push(id);
    return { spans, perms };
  },
  frame({ p, s }, t) {
    const steps = s.perms.length - 1, total = HOLD + steps * STEP, u = t % total;
    const k = clamp(Math.floor((u - HOLD) / STEP), 0, steps - 1), f = u < HOLD ? 0 : p.ease(clamp((u - HOLD - k * STEP) / (STEP * .8)));
    const from = u < HOLD ? s.perms[0] : s.perms[k], to = u < HOLD ? s.perms[0] : s.perms[k + 1];
    if (!from || !to) return;
    s.spans.forEach((sp, i) => {
      const a = from[i] ?? i, b = to[i] ?? i, x = lerp(a, b, f), lift = Math.sin(clamp(f) * Math.PI) * .32 * Math.sign(b - a);
      sp.style.transform = `translate(${x.toFixed(3)}ch, ${(-lift).toFixed(3)}em)`;
      sp.style.color = a === i && b === i ? '' : pick(p.palette, 0);
    });
  },
};
export default anagram;
