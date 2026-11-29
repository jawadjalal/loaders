import { pick, type LoaderDef } from '../core';

interface Beat { at: number[]; hold: number; end: number }
interface S { text: Text; caret: HTMLSpanElement; beats: Beat[]; total: number }

/** types each word with a person's rhythm, holds with a blinking caret, backspaces, types the next */
const typewriter: LoaderDef<S> = {
  name: 'typewriter', kind: 'dom', text: true, size: 32, still: 2, label: 'Writing',
  setup({ el, p, rnd }) {
    el.style.whiteSpace = 'pre';
    const text = el.appendChild(document.createTextNode('')), caret = el.appendChild(document.createElement('span'));
    caret.style.cssText = `display:inline-block;width:.09em;height:1.05em;margin-left:.06em;vertical-align:-.16em;border-radius:.03em;background:${pick(p.palette, 0)}`;
    let acc = 0;
    const beats = p.words.map(w => {
      const at: number[] = [];
      for (const ch of w) { acc += ch === ' ' ? .16 : .045 + rnd() * .07 + (rnd() < .08 ? .22 : 0); at.push(acc); }
      const hold = acc + 1.2;
      acc = hold + w.length * .03 + .35;
      return { at, hold, end: acc };
    });
    return { text, caret, beats, total: acc };
  },
  frame({ p, s }, t) {
    const u = t % s.total, i = Math.max(0, s.beats.findIndex(b => u < b.end)), b = s.beats[i], word = pick(p.words, i);
    if (!b) return;
    let n = 0;
    if (u < b.hold) for (const at of b.at) { if (u >= at) n++; }
    else n = Math.max(0, word.length - Math.floor((u - b.hold) / .03));
    const shown = word.slice(0, n);
    if (s.text.data !== shown) s.text.data = shown;
    const typing = u < b.hold - 1.2 || u > b.hold;
    s.caret.style.opacity = typing || (u * 2) % 1 < .55 ? '1' : '0';
  },
};
export default typewriter;
