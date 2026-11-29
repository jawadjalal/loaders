import { clamp, pick, type LoaderDef } from '../core';

interface S { spans: HTMLSpanElement[]; jit: number[] }
const GLYPHS = '01<>/\\[]{}=+*^?#%&';
const MONO = 'var(--captain-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace)';

/** each word decodes from glyphs left to right, holds, then scrambles away for the next */
const scramble: LoaderDef<S> = {
  name: 'scramble', kind: 'dom', text: true, size: 32, still: 1.9, label: 'Decoding',
  setup({ el, p, rnd }) {
    el.style.fontFamily = MONO;
    el.style.whiteSpace = 'pre';
    const n = Math.max(...p.words.map(w => w.length));
    const spans = Array.from({ length: n }, () => el.appendChild(document.createElement('span')));
    return { spans, jit: spans.map(() => rnd() * .08) };
  },
  frame({ p, s }, t) {
    const cyc = (w: string) => .35 + w.length * .055 + 1.5 + .45;
    let u = t % p.words.reduce((a, w) => a + cyc(w), 0), wi = 0;
    while (u >= cyc(pick(p.words, wi))) u -= cyc(pick(p.words, wi++));
    const word = pick(p.words, wi), L = word.length, bucket = Math.floor(t / .05), out = .35 + L * .055 + 1.5;
    s.spans.forEach((sp, i) => {
      const ch = word[i] ?? '', on = .08 + i * .055 + (s.jit[i] ?? 0), off = out + (L - 1 - i) * (.4 / Math.max(1, L));
      let text = ch, glyph = false;
      if (!ch || ch === ' ') text = ch;
      else if (u < on || u >= off) {
        const gone = u >= off + .12 || u < on - .25;
        text = gone ? ' ' : GLYPHS[(i * 7 + bucket * 13 + p.seed) % GLYPHS.length] ?? '#';
        glyph = true;
      }
      if (sp.textContent !== text) sp.textContent = text;
      sp.style.display = i < L ? '' : 'none';
      sp.style.color = glyph ? pick(p.palette, 0) : '';
      sp.style.opacity = glyph ? String(.55 + .45 * clamp(1 - Math.abs(u - on) / .25)) : '';
    });
  },
};
export default scramble;
