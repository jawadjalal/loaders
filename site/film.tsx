// The 16:9 film. film-rec.mjs loads film.html?rec=1 at 1920x1080, replaces the clock and steps it frame by frame.
// Open it without ?rec to watch it play in real time, scaled to the window. ?at=<shot index>|tune|end holds one scene, for checking.
// Cut on a fixed 1.3 s beat; every loader fills most of the frame height; no captions; a locked camera in every shot.
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { ITEMS, type Item } from './defs';
import { Playground } from './playground';
import './captain-tokens.css';
import './site.css';

declare global { interface Window { __film?: () => Promise<void>; __ready?: boolean; __done?: boolean; __settle?: number } }

const Q = new URLSearchParams(location.search);
const REC = Q.has('rec');
const BEAT = 1300;
const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
const LIGHT = { bg: '#F6F7F9', ink: '#111214', ink2: '#696E77' };
const DARK = { bg: '#0E0F11', ink: '#ECEDEF', ink2: '#989CA5' };
const H = 860; // a loader's height in the frame: 80% of 1080

// the montage, ordered for rhythm: colour, ground and shape change on every cut
const TOUR = ['thinking', 'mesh', 'fold', 'dotfield', 'delegating', 'ink', 'squircle', 'halftone', 'glass', 'planning', 'beads',
  'flow', 'liquid', 'ascii', 'searching', 'bloom', 'grain', 'polygon', 'dither', 'waiting', 'draw', 'breathe'];

// per shot: its height, where in its motion the shot starts, and props
const FRAME: Record<string, { size?: number; phase?: number; props?: Record<string, unknown> }> = {
  pendulum: { size: 1000, phase: 12.2, props: { density: 1 } },
  scramble: { size: 580, phase: .45, props: { text: '35 loaders' } },
  thinking: { phase: 2.2 }, searching: { phase: 1 }, planning: { size: 820, phase: 1.5 }, delegating: { phase: .55 }, waiting: { size: 1800, phase: .35 },
  dotfield: { phase: 2 }, breathe: { phase: 1.5 }, halftone: { phase: 1 }, ascii: { phase: 1 }, flow: { props: { stroke: 7, density: 1 } },
  dither: { size: 1000, phase: .3 }, bloom: { size: 1000, phase: 1, props: { density: 1 } }, liquid: { phase: 1.1 }, beads: { size: 1000, phase: .2 },
  fold: { size: 1200, phase: 2.25 }, ink: { size: 1000, phase: 1.1 }, squircle: { phase: .75 }, polygon: { phase: 1.25 }, draw: { phase: .55 },
  mesh: { size: 1100, phase: 2 }, glass: { phase: 1.2 }, grain: { size: 1400, phase: .6 },
};

interface Shot { kind: 'loader'; item: Item; size: number; phase: number; dark: boolean; props: Record<string, unknown> }
type Scene = Shot | { kind: 'tune' } | { kind: 'end' } | { kind: 'none' };

let setScene: (s: Scene) => void = () => {};

function shot(name: string): Shot {
  const item = ITEMS.find(i => i.name === name)!;
  const f = FRAME[name] ?? {};
  const size = f.size ?? H;
  // lines at half their icon-size weight: at 80% of the frame the default reads heavy
  const stroke = item.def.stroke ? { stroke: Math.round(size * item.def.stroke * .5) } : {};
  return { kind: 'loader', item, size, phase: f.phase ?? 1, dark: item.group === 'Shaders', props: { ...stroke, ...f.props } };
}

function LoaderShot({ s }: { s: Shot }) {
  const c = s.dark ? DARK : LIGHT;
  return (
    <div style={{ position: 'absolute', inset: 0, background: c.bg, color: c.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <s.item.C size={s.size} seed={11} phase={s.phase} label={s.item.title} {...s.props} />
    </div>
  );
}

/* ---------- the customizer: the real playground at 3x, one loader reshaped by its sliders ---------- */
const K = 3.6;
const TUNE_CSS = `
.fpg { position: absolute; left: 0; top: 0; width: ${1920 / K}px; height: ${1080 / K}px; transform: scale(${K}); transform-origin: 0 0; background: var(--captain-ground); color: var(--captain-ink); }
.fpg .pg { display: grid; grid-template-columns: 1fr 236px; height: 100%; }
.fpg .pg-head, .fpg .toggles, .fpg .out, .fpg .row.wide:not(:has(.swatches)) { display: none; }
.fpg .stage { grid-column: 1; grid-row: 1; height: 100%; }
.fpg .ctls { grid-column: 2; grid-row: 1; align-self: center; padding: 0 14px 0 10px; }
.fpg .row { grid-template-columns: 52px 1fr 40px; }
.fpg .row.wide { grid-template-columns: 52px 1fr; }
.fpg .sw { padding: 4px; }
`;

let cursorSet: (c: { x: number; y: number; down: boolean; on: boolean }) => void = () => {};
let tuneReady: () => void = () => {};

function Tune() {
  const item = ITEMS.find(i => i.name === 'polygon')!;
  const [cur, setCur] = useState({ x: 0, y: 0, down: false, on: false });
  cursorSet = setCur;
  useEffect(() => { requestAnimationFrame(() => tuneReady()); }, []);
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <style>{TUNE_CSS}</style>
      <div className="fpg"><Playground item={item} start={{ nonce: 1, seed: 11 }} open onClose={() => {}} /></div>
      <svg width="54" height="54" viewBox="0 0 24 24" style={{ position: 'absolute', left: cur.x - 8, top: cur.y - 4, opacity: cur.on ? 1 : 0, transform: `scale(${cur.down ? .9 : 1})`, transformOrigin: '8px 4px', filter: 'drop-shadow(0 2px 3px rgba(0,0,0,.25))' }}>
        <path d="M5 2.5v17.2l4.3-4.1 2.8 6.2 3.1-1.4-2.8-6.1h6.1z" fill="#111214" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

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

/** the cursor on eased paths; while dragging, the thumb sits under it */
/** runs the customizer until `end` (a performance.now() time) */
async function tune(end: number) {
  let cur = { x: 0, y: 0, down: false, on: true };
  const put = () => cursorSet({ ...cur });
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
  const slider = (label: string) => Array.from(document.querySelectorAll<HTMLInputElement>('.fpg input[type=range]')).find(i => i.closest('.row')?.textContent?.includes(label));
  const thumb = (input: HTMLInputElement, v: number) => {
    const r = input.getBoundingClientRect(), min = +input.min, max = +input.max, th = 18 * K;
    return { x: r.left + th / 2 + ((v - min) / (max - min)) * (r.width - th), y: r.top + r.height / 2 };
  };
  const move = async (d: number, to: { x: number; y: number }) => {
    const p0 = { ...cur };
    await tween(d, k => { cur = { ...cur, x: p0.x + (to.x - p0.x) * k, y: p0.y + (to.y - p0.y) * k }; put(); });
  };
  const drag = async (label: string, to: number, d: number) => {
    const input = slider(label);
    if (!input) return;
    const from = +input.value;
    await move(320, thumb(input, from));
    cur.down = true; put(); await wait(70);
    await tween(d, k => {
      const v = from + (to - from) * k;
      setter?.call(input, String(v));
      input.dispatchEvent(new Event('input', { bubbles: true }));
      cur = { ...cur, ...thumb(input, v) }; put();
    });
    cur.down = false; put(); await wait(90);
  };
  // the cursor starts on the Size thumb, so the first frame is already moving
  const size = slider('Size');
  if (size) cur = { ...cur, ...thumb(size, +size.value) };
  put();
  await drag('Size', 280, 700);
  await drag('Density', 1, 700);
  await drag('Stroke', 3.5, 600);
  const sw = document.querySelectorAll<HTMLElement>('.fpg .swatches .sw')[3] ?? null;
  if (sw) {
    const r = sw.getBoundingClientRect();
    await move(380, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
    cur.down = true; put(); await wait(90);
    sw.click();
    cur.down = false; put();
  }
  await until(end);
}

function End() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' }); }, []);
  return (
    <div style={{ position: 'absolute', inset: 0, background: LIGHT.bg, color: LIGHT.ink }}>
      <div ref={ref} style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 56 }}>
        <div style={{ font: '500 136px/1 var(--captain-font)', letterSpacing: '-.025em' }}>captain-loaders.vercel.app</div>
        <div style={{ font: '400 48px/1 var(--captain-font-mono)', color: LIGHT.ink2 }}>npx shadcn add https://captain-loaders.vercel.app/r/polygon.json</div>
      </div>
    </div>
  );
}

function Film() {
  const [scene, set] = useState<Scene>({ kind: 'none' });
  setScene = set;
  if (scene.kind === 'loader') return <LoaderShot key={scene.item.name} s={scene} />;
  if (scene.kind === 'tune') return <Tune />;
  if (scene.kind === 'end') return <End />;
  return <div style={{ position: 'absolute', inset: 0, background: LIGHT.bg }} />;
}

const SHOTS = ['pendulum', 'scramble', ...TOUR];

// every cut sits on an absolute beat, so waits never drift, and commits in the frame it lands on
const until = (t: number) => wait(Math.max(0, t - performance.now() - 1));
const cut = (s: Scene) => flushSync(() => setScene(s));

async function film() {
  const t0 = performance.now();
  let at = t0;
  for (const name of SHOTS) { cut(shot(name)); await until(at += BEAT); }
  await new Promise<void>(r => { tuneReady = r; cut({ kind: 'tune' }); });
  await tune(at += BEAT * 5);
  cut({ kind: 'end' });
  await until(at += BEAT * 3);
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

document.documentElement.style.setProperty('--captain-font-mono', '"Geist Mono", ui-monospace, Menlo, monospace');
document.body.style.margin = '0';
document.body.style.background = '#000';
createRoot(document.getElementById('root')!).render(<Stage />);
window.__film = film;
// load both faces before the first frame, so no shot starts in a fallback font
Promise.all(['400 40px "Geist Mono"', '400 40px "Instrument Sans"', '500 40px "Instrument Sans"'].map(f => document.fonts.load(f))).catch(() => {}).then(() => document.fonts.ready).then(() => {
  window.__ready = true;
  const at = Q.get('at');
  if (at === 'tune') {
    const ready = new Promise<void>(r => { tuneReady = r; });
    setScene({ kind: 'tune' });
    (window as { __tune?: () => Promise<void> }).__tune = () => ready.then(() => tune(performance.now() + BEAT * 5));
    return;
  }
  if (at === 'end') { setScene({ kind: 'end' }); return; }
  if (at != null) { setScene(shot(SHOTS[+at] ?? 'pendulum')); return; }
  if (!REC) setTimeout(() => void film(), 300);
});
