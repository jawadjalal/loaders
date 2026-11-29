// Every loader the catalog lists and src/loaders has, as a definition and a React component.
import type { LoaderDef } from '../src/core';
import { makeLoader } from '../src/react';
import { CATALOG, type Entry } from '../src/catalog';

const mods = import.meta.glob<{ default: LoaderDef<any> }>('../src/loaders/*.ts', { eager: true });

export interface Item extends Entry { def: LoaderDef<any>; C: ReturnType<typeof makeLoader> }

export const ITEMS: Item[] = CATALOG.flatMap(e => {
  const m = mods[`../src/loaders/${e.name}.ts`];
  return m ? [{ ...e, def: m.default, C: makeLoader(m.default) }] : [];
});

/** a size that fits a box of `box` px: square loaders fill it, wide ones fit its width, text sets a readable size */
export function fit(def: LoaderDef<any>, box: number) {
  if (def.text) return Math.round(Math.min(box * .34, 64));
  const a = def.aspect ?? 1;
  return Math.round(a > 1 ? Math.min(box * .5, (box * .78) / a) : box * .5);
}

export const pascal = (n: string) => n.replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase());
