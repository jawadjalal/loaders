// A clock we step by hand, observers we can count, and a 2D context that records every call,
// so the tests can check scheduling, cleanup and determinism without a real browser.
import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

export const frames: { id: number; cb: FrameRequestCallback }[] = [];
let fid = 0;
export let now = 0;
export const rafCalls = { n: 0 };
(globalThis as any).requestAnimationFrame = (cb: FrameRequestCallback) => { rafCalls.n++; frames.push({ id: ++fid, cb }); return fid; };
(globalThis as any).cancelAnimationFrame = (id: number) => { const i = frames.findIndex(f => f.id === id); if (i >= 0) frames.splice(i, 1); };
/** runs one frame for everything queued; returns how many callbacks ran */
export function step(ms = 1000 / 60) {
  now += ms;
  const q = frames.splice(0);
  for (const f of q) f.cb(now);
  return q.length;
}
export function drain() { for (let i = 0; i < 4 && frames.length; i++) step(); }

export const observers = { made: 0, live: 0 };
(globalThis as any).IntersectionObserver = class {
  constructor() { observers.made++; observers.live++; }
  observe() {}
  unobserve() {}
  takeRecords() { return []; }
  disconnect() { observers.live--; }
};

(globalThis as any).matchMedia = (q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });

/** every canvas gets a recording 2D context and no WebGL, so shader loaders take their fallback */
export const logs = new WeakMap<HTMLCanvasElement, string[]>();
const r = (v: unknown) => (typeof v === 'number' ? Math.round(v * 100) / 100 : typeof v === 'object' ? '[o]' : v);
if (typeof HTMLCanvasElement !== 'undefined') HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string) {
  if (kind !== '2d') return null;
  const log: string[] = [];
  logs.set(this, log);
  const canvas = this;
  const grad = { addColorStop() {} };
  const state: Record<string | symbol, unknown> = { canvas };
  return new Proxy(state, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'measureText') return (s: string) => ({ width: s.length * 8, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 });
      if (k === 'createImageData' || k === 'getImageData') return (...a: number[]) => { const w = a.length > 2 ? a[2]! : a[0]!, h = a.length > 2 ? a[3]! : a[1]!; return { width: w, height: h, data: new Uint8ClampedArray(Math.max(4, w * h * 4)) }; };
      if (k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createConicGradient' || k === 'createPattern') return () => grad;
      if (k === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
      if (k === 'isPointInPath' || k === 'isPointInStroke') return () => false;
      return (...a: unknown[]) => { log.push(`${String(k)}(${a.map(r).join(',')})`); };
    },
    set(t, k, v) { t[k] = v; log.push(`${String(k)}=${r(v)}`); return true; },
  }) as unknown as CanvasRenderingContext2D;
} as typeof HTMLCanvasElement.prototype.getContext;

afterEach(() => { if (typeof document !== 'undefined') cleanup(); drain(); });
