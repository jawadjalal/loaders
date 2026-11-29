import { lerp, type LoaderDef } from '../core';

interface S { pre: HTMLPreElement; cols: number; rows: number; ph: number }
const RAMP = ' .·:-=+*#%@';

/** interference between two moving sources, drawn in characters */
const ascii: LoaderDef<S> = {
  name: 'ascii', kind: 'dom', size: 48, still: .9, label: 'Loading',
  setup({ el, p, rnd }) {
    const cols = Math.round(lerp(10, 22, p.density)), fs = p.w / cols / .6, rows = Math.max(3, Math.floor(p.h / fs));
    const pre = el.appendChild(document.createElement('pre'));
    pre.style.cssText = `margin:0;padding:0;border:0;background:none;max-height:none;white-space:pre;color:inherit;font:${fs.toFixed(2)}px/1 var(--captain-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);letter-spacing:0;height:100%;display:flex;flex-direction:column;justify-content:center;overflow:hidden;user-select:none`;
    return { pre, cols, rows, ph: rnd() * 6.28 };
  },
  frame({ s }, t) {
    const { cols, rows } = s, asp = .6;
    const ax = cols * (.5 + .32 * Math.cos(t * .8 + s.ph)), ay = rows * (.5 + .4 * Math.sin(t * 1.1 + s.ph));
    const bx = cols * (.5 + .32 * Math.cos(t * .63 + s.ph + 2.5)), by = rows * (.5 + .4 * Math.sin(t * .71 + s.ph + 1));
    let out = '';
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const da = Math.hypot((x - ax) * asp, y - ay), db = Math.hypot((x - bx) * asp, y - by);
        const v = (Math.sin(da * 1.3 - t * 4) + Math.sin(db * 1.3 - t * 3.3)) / 4 + .5;
        out += RAMP[Math.min(RAMP.length - 1, Math.floor(v * v * RAMP.length))] ?? ' ';
      }
      if (y < rows - 1) out += '\n';
    }
    if (s.pre.textContent !== out) s.pre.textContent = out;
  },
};
export default ascii;
