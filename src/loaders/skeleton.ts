import { lerp, type LoaderDef } from '../core';

interface S { blocks: HTMLDivElement[] }

/** a card skeleton that breathes in reading order: avatar, name, lines, then the picture */
const skeleton: LoaderDef<S> = {
  name: 'skeleton', kind: 'dom', size: 96, aspect: 1.6, still: .8, label: 'Loading content',
  setup({ el, p, rnd }) {
    const W = p.w, H = p.h, u = H / 12, lines = Math.round(lerp(2, 5, p.density)), blocks: HTMLDivElement[] = [];
    const add = (x: number, y: number, w: number, h: number, r: number) => {
      const b = el.appendChild(document.createElement('div'));
      b.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${r}px;background:currentColor`;
      blocks.push(b);
    };
    add(u, u, u * 2.4, u * 2.4, u * 1.2);
    add(u * 4.2, u * 1.2, W * .38, u * .8, u * .4);
    add(u * 4.2, u * 2.5, W * .22, u * .7, u * .35);
    const top = u * 4.6, gap = (H * .52 - u) / Math.max(1, lines);
    for (let i = 0; i < lines; i++) add(u, top + i * gap, (W - 2 * u) * (i === lines - 1 ? lerp(.45, .7, rnd()) : lerp(.86, 1, rnd())), u * .7, u * .35);
    add(W - u - W * .26, H - u - u * 2.6, W * .26, u * 2.6, u * .5);
    return { blocks };
  },
  frame({ s }, t) {
    s.blocks.forEach((b, i) => {
      const k = .5 + .5 * Math.sin((t - i * .11) * 3.6);
      b.style.opacity = lerp(.07, .19, k * k).toFixed(3);
    });
  },
};
export default skeleton;
