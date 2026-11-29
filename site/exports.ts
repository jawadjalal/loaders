// What the playground copies: React, plain HTML, the shadcn item, and a prompt for a coding agent.
// Each one carries only the props you changed, so the copy is exactly what you tuned and nothing more.
import type { Easing, LoaderProps } from '../src/core';
import { pascal, type Item } from './defs';

export const HOME = 'https://captain-loaders.vercel.app';
export const REPO = 'https://github.com/jawadjalal/loaders';

export interface Tune {
  size: number; speed: number; density: number; stroke: number | null; seed: number | null;
  palette: string[] | null; easing: Easing; label: string; text: string; progress: number | null;
  reduced: boolean; done: boolean;
}

export function initial(item: Item, size: number): Tune {
  return {
    size, speed: 1, density: .5, stroke: null, seed: null, palette: null,
    easing: item.def.easing ?? 'smooth', label: item.def.label ?? 'Loading', text: '', progress: null,
    reduced: false, done: false,
  };
}

const words = (s: string) => (s.includes('|') ? s.split('|').map(w => w.trim()).filter(Boolean) : s.trim());

/** the props the preview gets */
export function preview(s: Tune, previewSeed: number): LoaderProps {
  return {
    size: s.size, speed: s.speed, density: s.density, easing: s.easing, label: s.label,
    seed: s.seed ?? previewSeed,
    ...(s.stroke != null && { stroke: s.stroke }),
    ...(s.palette && { palette: s.palette }),
    ...(s.text.trim() && { text: words(s.text) }),
    ...(s.progress != null && { progress: s.progress }),
    reducedMotion: s.reduced ? 'always' : 'user',
    done: s.done, doneLabel: 'Done',
  };
}

/** only what differs from the loader's defaults */
export function changed(item: Item, s: Tune): Record<string, unknown> {
  const d = item.def, o: Record<string, unknown> = {};
  if (s.size !== (d.size ?? 48)) o.size = s.size;
  if (s.speed !== 1) o.speed = s.speed;
  if (item.knobs.includes('density') && s.density !== .5) o.density = s.density;
  if (item.knobs.includes('stroke') && s.stroke != null) o.stroke = s.stroke;
  if (item.knobs.includes('palette') && s.palette) o.palette = s.palette;
  if (item.knobs.includes('easing') && s.easing !== (d.easing ?? 'smooth')) o.easing = s.easing;
  if (s.seed != null) o.seed = s.seed;
  if (item.knobs.includes('text') && s.text.trim()) o.text = words(s.text);
  if (item.knobs.includes('progress') && s.progress != null) o.progress = s.progress;
  o.label = s.label || 'Loading';
  return o;
}

const jsx = (o: Record<string, unknown>) =>
  Object.entries(o).map(([k, v]) => (typeof v === 'string' ? `${k}=${JSON.stringify(v)}` : `${k}={${JSON.stringify(v)}}`)).join(' ');

export function react(item: Item, s: Tune) {
  const C = pascal(item.name);
  return `// npx shadcn@latest add ${HOME}/r/${item.name}.json\nimport { ${C} } from "@/components/loaders/${item.name}";\n\n<${C} ${jsx(changed(item, s))} />`;
}

export function shadcn(item: Item) {
  return `npx shadcn@latest add ${HOME}/r/${item.name}.json\n\n# the item: ${HOME}/r/${item.name}.json\n# files land in components/loaders/: core.ts, react.tsx, defs/${item.name}.ts and ${item.name}.tsx`;
}

/** the module's `export{a as def,b as loader,...}` becomes local names, so it can sit in an inline script */
export function inline(source: string) {
  return source.replace(/export\s*\{([^}]*)\};?\s*$/, (_, list: string) =>
    'const ' + list.split(',').map(p => { const [a, b] = p.trim().split(/\s+as\s+/); return `${b ?? a}=${a}`; }).join(',') + ';');
}

/** shown on screen with the module folded; `source` is inlined when copying */
export function html(item: Item, s: Tune, source?: string) {
  const body = source ? inline(source.trim()) : `/* captain-loaders ${item.name}, MIT. The module (about 2 KB) is inlined here when you copy. */`;
  return `<span id="loader"></span>\n<script type="module">\n${body}\nloader(document.getElementById("loader"), def, ${JSON.stringify(changed(item, s))});\n</script>`;
}

export function prompt(item: Item, s: Tune) {
  const C = pascal(item.name);
  return `Add the ${item.title} loader from Captain loaders (MIT, ${REPO}) to this React app. ` +
    `Install it with \`npx shadcn@latest add ${HOME}/r/${item.name}.json\`, which adds components/loaders/ (core.ts, react.tsx, defs/${item.name}.ts and ${item.name}.tsx) and needs no packages. ` +
    `Render \`<${C} ${jsx(changed(item, s))} />\` wherever the app waits for this work, and set label to what is loading. ` +
    `Keep it as it is: it renders its own role="status" with a polite live label, follows prefers-reduced-motion, pauses off screen and is safe to server render, so don't wrap it in another live region or add animation around it. ` +
    `When the work finishes, pass done (with a doneLabel such as "Done") so it eases to a stop and announces it, then remove it.`;
}
