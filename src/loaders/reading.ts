import { clamp, lerp, pick, rr, seek, type LoaderDef } from '../core';

interface Word { x: number; y: number; w: number }
interface S { words: Word[]; ends: Float32Array; total: number }

/** lines of a page read word by word: read words darken, the current word fills in the accent */
const reading: LoaderDef<S> = {
  name: 'reading', kind: 'canvas', size: 48, aspect: 1.25, still: 2.2, label: 'Reading',
  setup({ p, rnd }) {
    const lines = Math.round(lerp(3, 6, p.density)), mx = p.w * .14, my = p.h * .2, lw = p.w - 2 * mx;
    const gap = (p.h - 2 * my) / (lines - 1), words: Word[] = [];
    for (let l = 0; l < lines; l++) {
      const end = l === lines - 1 ? lw * lerp(.4, .7, rnd()) : lw;
      for (let x = 0; x < end - lw * .08;) {
        const w = Math.min(end - x, lw * lerp(.12, .34, rnd()));
        words.push({ x: mx + x, y: my + l * gap, w });
        x += w + lw * .05;
      }
    }
    const ends = new Float32Array(words.length);
    let acc = 0;
    words.forEach((w, i) => { acc += .1 + (w.w / lw) * .55; ends[i] = acc; });
    return { words, ends, total: acc + .9 };
  },
  frame({ g, p, s }, t) {
    if (!g) return;
    const tt = t % s.total, i = tt >= (s.ends[s.ends.length - 1] ?? 0) ? s.words.length : seek(s.ends, tt);
    const start = i ? s.ends[i - 1] ?? 0 : 0, f = i < s.words.length ? p.ease(clamp((tt - start) / ((s.ends[i] ?? 1) - start))) : 0;
    const reset = clamp((tt - (s.total - .35)) / .35), h = p.h * .085;
    s.words.forEach((w, k) => {
      g.fillStyle = p.ink;
      g.globalAlpha = k < i ? lerp(.5, .14, reset) : .14;
      rr(g, w.x, w.y - h / 2, w.w, h, h / 2);
      g.fill();
      if (k === i) {
        g.globalAlpha = 1;
        g.fillStyle = pick(p.palette, 0);
        rr(g, w.x, w.y - h / 2, Math.max(h, w.w * f), h, h / 2);
        g.fill();
      }
    });
    g.globalAlpha = 1;
  },
};
export default reading;
