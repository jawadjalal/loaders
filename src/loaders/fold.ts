import { clamp, mix, pick, type LoaderDef } from '../core';

interface Tile { el: HTMLDivElement; front: HTMLDivElement; back: HTMLDivElement }
interface S { tiles: Tile[]; face: string; rear: string }
const T = 3.4;

/** a sheet folds its right half over, then its bottom half up, holds, and opens again */
const fold: LoaderDef<S> = {
  name: 'fold', kind: 'dom', size: 48, easing: 'smooth', still: 1.5, label: 'Loading',
  setup({ el, p }) {
    const S = p.h, half = Math.round(S * .29), paper = document.createElement('div');
    paper.style.cssText = `position:absolute;left:${(p.w - half * 2) / 2}px;top:${(S - half * 2) / 2}px;width:${half * 2}px;height:${half * 2}px;transform-style:preserve-3d;perspective:none`;
    el.style.perspective = `${S * 4}px`;
    const c = pick(p.palette, 0);
    const tiles = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => {
      const t = document.createElement('div'), front = document.createElement('div'), back = document.createElement('div');
      t.style.cssText = `position:absolute;left:${(x ?? 0) * half}px;top:${(y ?? 0) * half}px;width:${half}px;height:${half}px;transform-style:preserve-3d;transform-origin:0 0`;
      const r = ['3px 0 0 0', '0 3px 0 0', '0 0 0 3px', '0 0 3px 0'][(y ?? 0) * 2 + (x ?? 0)];
      for (const f of [front, back]) { f.style.cssText = `position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:${r}`; t.appendChild(f); }
      back.style.transform = x ? 'rotateY(180deg)' : 'rotateX(180deg)';
      paper.appendChild(t);
      return { el: t, front, back };
    });
    el.appendChild(paper);
    return { tiles, face: c, rear: mix(c, '#ffffff', .45) };
  },
  frame({ p, s }, t) {
    const u = t % T, e = p.ease;
    const a = u < .6 ? e(u / .6) : u < 2.3 ? 1 : 1 - e(clamp((u - 2.75) / .55));
    const b = u < .75 ? 0 : u < 2.1 ? e(clamp((u - .75) / .6)) : 1 - e(clamp((u - 2.1) / .55));
    const shade = (x: number) => Math.abs(Math.sin(x * Math.PI)) * .3;
    s.tiles.forEach((tile, i) => {
      const right = i % 2 === 1, low = i > 1, ay = right ? a : 0, bx = low ? b : 0;
      const lift = (right ? ay : 0) + (low ? bx * 2 : 0);
      tile.el.style.transform = `translateZ(${(lift * .6).toFixed(2)}px) rotateX(${(180 * bx).toFixed(2)}deg) rotateY(${(-180 * ay).toFixed(2)}deg)`;
      const k = Math.max(shade(ay), shade(bx));
      tile.front.style.background = mix(s.face, '#000000', k);
      tile.back.style.background = mix(s.rear, '#000000', k * .6);
    });
  },
};
export default fold;
