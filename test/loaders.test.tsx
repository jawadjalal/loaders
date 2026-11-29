import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { CATALOG } from '../src/catalog';
import { loader, mount, type LoaderDef } from '../src/core';
import { makeLoader } from '../src/react';
import { drain, frames, logs, observers, rafCalls, step } from './setup';

const mods = import.meta.glob<{ default: LoaderDef<any> }>('../src/loaders/*.ts', { eager: true });
const present = CATALOG.filter(e => mods[`../src/loaders/${e.name}.ts`]);
const def = (n: string) => mods[`../src/loaders/${n}.ts`]!.default;

/** what a loader drew: canvas calls, or the DOM it built */
function trace(el: HTMLElement) {
  const c = el.querySelector('canvas');
  // ids are unique per instance by design (clip paths, gradients), so compare everything but them
  // with no WebGL (as here) the shaders fall back to a CSS gradient on the box
  return (c && logs.get(c)?.join(';')) || el.style.background || el.innerHTML.replace(/(id="|url\(#|href="#)[^")]*/g, '$1ID');
}

it('the catalog lists 30 or more distinct loaders', () => {
  expect(CATALOG.length).toBeGreaterThanOrEqual(30);
  expect(new Set(CATALOG.map(e => e.name)).size).toBe(CATALOG.length);
});

it('every catalog entry has a loader file', () => {
  expect(CATALOG.filter(e => !mods[`../src/loaders/${e.name}.ts`]).map(e => e.name)).toEqual([]);
});

describe.each(present.map(e => [e.name, e] as const))('%s', (name, entry) => {
  const d = def(name);
  const C = makeLoader(d);

  it('is named and typed like its file', () => {
    expect(d.name).toBe(name);
    expect(['canvas', 'dom']).toContain(d.kind);
  });

  it('renders a polite status with its label', () => {
    const { getByRole } = render(<C label={`${entry.title} test`} />);
    const s = getByRole('status');
    expect(s).toHaveAttribute('aria-live', 'polite');
    expect(s).toHaveTextContent(`${entry.title} test`);
    expect(s.querySelector('[aria-hidden="true"]')).not.toBeNull();
  });

  it('draws 90 frames at three densities without throwing, and keeps scheduling', () => {
    for (const density of [0, .5, 1]) {
      const { unmount } = render(<C seed={3} density={density} progress={entry.knobs.includes('progress') ? .4 : undefined} />);
      for (let i = 0; i < 90; i++) step();
      expect(frames.length).toBeGreaterThan(0);
      unmount();
      drain();
    }
  });

  it('shows a still pose under reduced motion without scheduling a frame', () => {
    drain();
    const before = rafCalls.n;
    const el = document.createElement('span');
    document.body.appendChild(el);
    const i = mount(el, d, { reducedMotion: 'always', seed: 1 });
    expect(rafCalls.n).toBe(before);
    expect(trace(el).length).toBeGreaterThan(0);
    i.destroy();
    el.remove();
  });

  it('stops its frames and disconnects its observer on unmount', () => {
    drain();
    const live = observers.live;
    const { unmount } = render(<C seed={2} />);
    step();
    expect(frames.length).toBe(1);
    expect(observers.live).toBe(live + 1);
    unmount();
    expect(observers.live).toBe(live);
    step();
    expect(frames.length).toBe(0);
  });

  it('is deterministic for a seed', () => {
    const run = () => {
      const el = document.createElement('span');
      document.body.appendChild(el);
      const i = mount(el, d, { seed: 42, size: 64, label: 'x' });
      const out = trace(el);
      i.destroy();
      el.remove();
      return out;
    };
    expect(run()).toBe(run());
  });

  it('changes props in place without remounting the box', () => {
    const el = document.createElement('span');
    document.body.appendChild(el);
    const i = loader(el, d, { seed: 5, label: 'Loading' });
    const art = el.firstElementChild;
    i.update({ seed: 5, label: 'Still loading', speed: 2, color: '#123456' });
    expect(el.firstElementChild).toBe(art);
    expect(el).toHaveTextContent('Still loading');
    i.update({ seed: 5, label: 'Still loading', done: true, doneLabel: 'Done' });
    expect(el).toHaveTextContent('Done');
    i.destroy();
    el.remove();
  });
});
