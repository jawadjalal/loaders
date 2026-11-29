import { lerp, pick, type LoaderDef } from '../core';

interface S { glyphs: Text; word: HTMLSpanElement; ring: [number, number][]; len: number }
const BIT = [[0x01, 0x08], [0x02, 0x10], [0x04, 0x20], [0x40, 0x80]];

/** a worm of braille dots running round three cells, for inline text */
const braille: LoaderDef<S> = {
  name: 'braille', kind: 'dom', text: true, size: 32, still: .3, label: 'Working',
  setup({ el, p }) {
    el.style.whiteSpace = 'pre';
    const glyphs = el.appendChild(document.createTextNode('')), word = el.appendChild(document.createElement('span'));
    word.style.cssText = 'margin-left:.45em;opacity:.7';
    word.textContent = p.words[0] === p.label ? '' : pick(p.words, 0);
    const ring: [number, number][] = [];
    for (let x = 0; x < 6; x++) ring.push([x, 0]);
    for (let y = 1; y < 4; y++) ring.push([5, y]);
    for (let x = 4; x >= 0; x--) ring.push([x, 3]);
    for (let y = 2; y > 0; y--) ring.push([0, y]);
    return { glyphs, word, ring, len: Math.round(lerp(3, 8, p.density)) };
  },
  frame({ s }, t) {
    const head = Math.floor(t / .07), cells = [0, 0, 0];
    for (let k = 0; k < s.len; k++) {
      const [x, y] = pick(s.ring, head - k), c = x >> 1;
      cells[c] = (cells[c] ?? 0) | (BIT[y]?.[x & 1] ?? 0);
    }
    const txt = String.fromCharCode(...cells.map(b => 0x2800 + b));
    if (s.glyphs.data !== txt) s.glyphs.data = txt;
  },
};
export default braille;
