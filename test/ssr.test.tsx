// @vitest-environment node
import { expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { CATALOG } from '../src/catalog';
import type { LoaderDef } from '../src/core';
import { makeLoader } from '../src/react';

const mods = import.meta.glob<{ default: LoaderDef<any> }>('../src/loaders/*.ts', { eager: true });

it('there is no window here', () => { expect(typeof window).toBe('undefined'); });

it.each(CATALOG.filter(e => mods[`../src/loaders/${e.name}.ts`]).map(e => [e.name] as const))('%s renders on the server, sized and labelled', name => {
  const C = makeLoader(mods[`../src/loaders/${name}.ts`]!.default);
  const html = renderToString(<C size={40} label="Server label" />);
  expect(html).toContain('role="status"');
  expect(html).toContain('aria-live="polite"');
  expect(html).toContain('Server label');
  expect(html).toMatch(/height:40px|font-size:20px/);
});
