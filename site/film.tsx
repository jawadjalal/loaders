// The 16:9 film. film-rec.mjs loads film.html?rec=1 at 1920x1080, replaces the clock and steps it frame by frame.
// Open it without ?rec to watch it play in real time, scaled to the window.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ITEMS, type Item } from './defs';
import './captain-tokens.css';

declare global { interface Window { __film?: () => Promise<void>; __ready?: boolean; __done?: boolean; __cue?: (s: string) => void } }

const REC = new URLSearchParams(location.search).has('rec');
const BEAT = 750;
const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
const LIGHT = { bg: '#F6F7F9', ink: '#111214', ink2: '#696E77' };
const DARK = { bg: '#0E0F11', ink: '#ECEDEF', ink2: '#989CA5' };

// how each loader is framed: its size at 1080p, where in its motion the shot starts, and props for the film
const FRAME: Record<string, { size?: number; phase?: number; props?: Record<string, unknown> }> = {
  thinking: { phase: 2.2 }, reading: { size: 560, phase: 1.2 }, searching: { phase: 1 }, planning: { size: 560, phase: 1.5 },
  delegating: { phase: .55 }, waiting: { phase: .35 },
  scramble: { size: 240, phase: .2, props: { text: 'Decrypting' } }, typewriter: { size: 220, phase: .3, props: { text: ['Reading files'] } },
  shimmer: { size: 240, phase: .1, props: { text: 'Thinking' } }, anagram: { size: 240, phase: 1.15, props: { text: 'Planning' } },
  counter: { size: 260, phase: .9, props: { text: 'tokens' } }, braille: { size: 240, props: { text: 'Working' } },
  dotfield: { phase: 2 }, orbit: { phase: 1.2 }, breathe: { phase: 1.5 }, halftone: { phase: 1 }, ascii: { phase: 1 }, flow: { props: { stroke: 3, density: .9 } }, flock: {},
  dither: { phase: .3 }, bloom: { phase: 1 }, liquid: { phase: 1.1 }, pendulum: { phase: 6.6, props: { density: 1 } }, beads: { size: 520, phase: .2 },
  fold: { phase: .25 }, ink: { phase: 1.1 }, squircle: { phase: .75 }, polygon: { phase: 1.25 }, draw: { phase: .55 },
  inchworm: { size: 100, phase: .2 }, skeleton: { size: 420 }, ticks: { phase: .4 }, mesh: { phase: 2 }, glass: { phase: 1.2 }, grain: { phase: .6 },
};

interface Shot { kind: 'loader'; item: Item; size: number; phase: number; dark: boolean; props: Record<string, unknown>; hero?: boolean }
type Scene = Shot | { kind: 'end' } | { kind: 'play' } | { kind: 'none' };

let setScene: (s: Scene) => void = () => {};

function shot(name: string, hero = false): Shot {
  const item = ITEMS.find(i => i.name === name)!;
  const f = FRAME[name] ?? {};
  return { kind: 'loader', item, size: hero ? 940 : f.size ?? 640, phase: hero ? 12.2 : f.phase ?? 1, dark: item.group === 'Shaders', props: f.props ?? {}, hero };
}

function Frame({ dark, children }: { dark: boolean; children: ReactNode }) {
  const c = dark ? DARK : LIGHT;
  return <div style={{ position: 'absolute', inset: 0, background: c.bg, color: c.ink, overflow: 'hidden' }}>{children}</div>;
}

function LoaderShot({ s }: { s: Shot }) {
  const cam = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // one continuous eased push for the length of the shot
    cam.current?.animate([{ transform: 'scale(1)' }, { transform: `scale(${s.hero ? 1.08 : 1.045})` }], { duration: s.hero ? 3000 : BEAT, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'forwards' });
  }, [s]);
  const c = s.dark ? DARK : LIGHT;
  return (
    <Frame dark={s.dark}>
      <div ref={cam} style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingBottom: s.hero ? 0 : 70 }}>
        <s.item.C size={s.size} seed={11} phase={s.phase} label={s.item.title} {...s.props} />
      </div>
      {!s.hero && (
        <div style={{ position: 'absolute', left: 120, bottom: 104, font: '500 60px/1 var(--captain-font)', letterSpacing: '-.01em', color: c.ink }}>
          {s.item.title}
        </div>
      )}
    </Frame>
  );
}

function End() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' }); }, []);
  return (
    <Frame dark={false}>
      <div ref={ref} style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', font: '500 88px/1 var(--captain-font)', letterSpacing: '-.015em' }}>
        captain-loaders.vercel.app
      </div>
    </Frame>
  );
}

function Film() {
  const [scene, set] = useState<Scene>({ kind: 'none' });
  setScene = set;
  if (scene.kind === 'loader') return <LoaderShot key={scene.item.name + (scene.hero ? '-hero' : '')} s={scene} />;
  if (scene.kind === 'end') return <End />;
  if (scene.kind === 'play') return <Play />;
  return <Frame dark={false}>{null}</Frame>;
}

/* ---------- the playground beat: the real site in an iframe, cropped at 2x, driven by an eased cursor ---------- */
const VW = 1440, VH = 900;
declare global { interface Window { __settle?: number } }
interface Cam { x: number; y: number; k: number }
const ease = (x: number) => (x < .5 ? 4 * x * x * x : 1 - (2 - 2 * x) ** 3 / 2);
const frame = () => new Promise<number>(r => requestAnimationFrame(r));
async function tween(ms: number, fn: (k: number) => void) {
  const t0 = performance.now();
  for (;;) {
    const k = Math.min(1, (performance.now() - t0) / ms);
    fn(ease(k));
    if (k >= 1) return;
    await frame();
  }
}

let playReady: (w: Window) => void = () => {};
let camSet: (c: Cam) => void = () => {};
let curSet: (c: { x: number; y: number; down: boolean; on: boolean }) => void = () => {};

function Play() {
  const ifr = useRef<HTMLIFrameElement>(null);
  const [cam, setCam] = useState<Cam>({ x: 0, y: 60, k: 2 });
  const [cur, setCur] = useState({ x: 520, y: 700, down: false, on: false });
  camSet = setCam; curSet = setCur;
  useEffect(() => {
    try { localStorage.setItem('cl-theme', 'light'); } catch { /* private mode */ }
    const el = ifr.current;
    if (!el) return;
    const go = () => { if (el.contentWindow) playReady(el.contentWindow); };
    el.addEventListener('load', go);
    return () => el.removeEventListener('load', go);
  }, []);
  const sx = (cur.x - cam.x) * cam.k, sy = (cur.y - cam.y) * cam.k;
  return (
    <Frame dark={false}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: VW, height: VH, transformOrigin: '0 0', transform: `scale(${cam.k}) translate(${-cam.x}px, ${-cam.y}px)` }}>
        <iframe ref={ifr} src="/?film=1" title="Playground" style={{ width: VW, height: VH, border: 0, display: 'block', background: '#F6F7F9' }} />
      </div>
      <svg width="40" height="40" viewBox="0 0 24 24" style={{ position: 'absolute', left: sx - 6, top: sy - 3, opacity: cur.on ? 1 : 0, transform: `scale(${cur.down ? .9 : 1})`, transformOrigin: '6px 3px', filter: 'drop-shadow(0 2px 3px rgba(0,0,0,.25))' }}>
        <path d="M5 2.5v17.2l4.3-4.1 2.8 6.2 3.1-1.4-2.8-6.1h6.1z" fill="#111214" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </Frame>
  );
}

/** the cursor and camera, moved together on eased paths; the cursor settles before every click */
async function playground(w: Window) {
  const d = w.document, W = w as unknown as typeof globalThis;
  const q = <T extends Element>(sel: string) => d.querySelector<T>(sel);
  const rect = (el: Element | null) => { const r = el?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2, r } : { x: 0, y: 0, r: null }; };
  let cam: Cam = { x: 0, y: 60, k: 2 }, cur = { x: 520, y: 700, down: false, on: true };
  const put = () => { camSet({ ...cam }); curSet({ ...cur }); };
  const move = async (ms: number, to: { x?: number; y?: number }, camTo?: Partial<Cam>) => {
    const c0 = { ...cam }, p0 = { ...cur }, c1 = { ...cam, ...camTo };
    await tween(ms, k => {
      cam = { x: c0.x + (c1.x - c0.x) * k, y: c0.y + (c1.y - c0.y) * k, k: c0.k + (c1.k - c0.k) * k };
      cur = { ...cur, x: p0.x + ((to.x ?? p0.x) - p0.x) * k, y: p0.y + ((to.y ?? p0.y) - p0.y) * k };
      put();
    });
  };
  const press = async (el: HTMLElement | null) => {
    cur.down = true; put(); await wait(110);
    el?.click();
    cur.down = false; put(); await wait(140);
  };
  const setter = Object.getOwnPropertyDescriptor(W.HTMLInputElement.prototype, 'value')?.set;
  const drag = async (label: string, to: number, ms: number) => {
    const input = Array.from(d.querySelectorAll<HTMLInputElement>('input[type=range]')).find(i => i.closest('.row')?.textContent?.includes(label));
    if (!input) return;
    const min = +input.min, max = +input.max, from = +input.value, r = input.getBoundingClientRect();
    const tx = (v: number) => r.left + 9 + ((v - min) / (max - min)) * (r.width - 18);
    await move(450, { x: tx(from), y: r.top + r.height / 2 });
    cur.down = true; put(); await wait(90);
    await tween(ms, k => {
      const v = from + (to - from) * k;
      setter?.call(input, String(v));
      input.dispatchEvent(new W.Event('input', { bubbles: true }));
      cur.x = tx(v); put();
    });
    cur.down = false; put(); await wait(120);
  };
  Object.defineProperty(w.navigator, 'clipboard', { value: { writeText: async () => {} }, configurable: true });

  put();
  await wait(100);
  // open Thinking: the panel slides over the wall while the camera follows it right
  const cell = q<HTMLElement>('.cell[data-name="thinking"]');
  const c = rect(cell);
  await move(500, { x: c.x + 30, y: c.y + 20 });
  await press(cell);
  await move(750, { x: 1010, y: 380 }, { x: VW - 960, y: 40 });
  await wait(100);
  await drag('Speed', 2.4, 620);
  await drag('Density', 1, 560);
  // a palette, then down to the export
  const sw = d.querySelectorAll<HTMLElement>('.swatches .sw')[2] ?? null;
  const panel = q<HTMLElement>('.panel');
  const s2 = rect(sw);
  await move(550, { x: s2.x, y: s2.y }, { y: Math.max(0, Math.min(VH - 540, s2.y - 300)) });
  await press(sw);
  await wait(150);
  if (panel) {
    const top = panel.scrollTop, out = q<HTMLElement>('.out');
    const want = out ? out.getBoundingClientRect().top + panel.scrollTop - 120 : 400;
    const y0 = cur.y;
    await tween(550, k => { panel.scrollTop = top + (want - top) * k; cur.y = y0 - (want - top) * k * .4; put(); });
  }
  const tab = Array.from(d.querySelectorAll<HTMLElement>('[role=tab]')).find(t => t.textContent === 'Prompt') ?? null;
  const t = rect(tab);
  await move(450, { x: t.x, y: t.y });
  await press(tab);
  await wait(250);
  const btn = q<HTMLElement>('.out .ink'), b = rect(btn);
  await move(450, { x: b.x, y: b.y });
  await press(btn);
  await wait(700);
  cur.on = false; put();
}

async function film() {
  setScene(shot('pendulum', true));
  await wait(3000);
  for (const it of ITEMS) { setScene(shot(it.name)); await wait(BEAT); }
  const w = await new Promise<Window>(r => { playReady = r; window.__settle = 4500; setScene({ kind: 'play' }); });
  await wait(100);
  await playground(w);
  setScene({ kind: 'end' });
  await wait(2300);
  window.__done = true;
}

function Stage() {
  const [k, setK] = useState(1);
  useEffect(() => {
    if (REC) return;
    const fitK = () => setK(Math.min(innerWidth / 1920, innerHeight / 1080));
    fitK();
    addEventListener('resize', fitK);
    return () => removeEventListener('resize', fitK);
  }, []);
  return (
    <div style={{ position: 'fixed', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${k})`, transformOrigin: '0 0', overflow: 'hidden', fontFamily: 'var(--captain-font)' }}>
      <Film />
    </div>
  );
}

document.body.style.margin = '0';
document.body.style.background = '#000';
createRoot(document.getElementById('root')!).render(<Stage />);
window.__film = film;
document.fonts.ready.then(() => {
  window.__ready = true;
  if (!REC) setTimeout(() => void film(), 300);
});
