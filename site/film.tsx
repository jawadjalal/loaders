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
  dotfield: { phase: 2 }, orbit: { phase: 1.2 }, breathe: { phase: 1.5 }, halftone: { phase: 1 }, ascii: { phase: 1 }, flow: {}, flock: {},
  dither: { phase: .3 }, bloom: { phase: 1 }, liquid: { phase: 1.1 }, pendulum: { phase: 4.2, props: { density: 1 } }, beads: { size: 520, phase: .2 },
  fold: { phase: .25 }, ink: { phase: 1.1 }, squircle: { phase: .75 }, polygon: { phase: 1.25 }, draw: { phase: .55 },
  inchworm: { size: 100, phase: .2 }, skeleton: { size: 420 }, ticks: { phase: .4 }, mesh: { phase: 2 }, glass: { phase: 1.2 }, grain: { phase: .6 },
};

interface Shot { kind: 'loader'; item: Item; size: number; phase: number; dark: boolean; props: Record<string, unknown>; hero?: boolean }
type Scene = Shot | { kind: 'end' } | { kind: 'play' } | { kind: 'none' };

let setScene: (s: Scene) => void = () => {};

function shot(name: string, hero = false): Shot {
  const item = ITEMS.find(i => i.name === name)!;
  const f = FRAME[name] ?? {};
  return { kind: 'loader', item, size: hero ? 940 : f.size ?? 640, phase: f.phase ?? 1, dark: item.group === 'Shaders', props: f.props ?? {}, hero };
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

/* ---------- the playground beat: the real site in an iframe, cropped at 2x ---------- */
let playDone: () => void = () => {};
function Play() {
  useEffect(() => { playDone(); }, []);
  return <Frame dark={false}>{null}</Frame>;
}

async function film() {
  setScene(shot('pendulum', true));
  await wait(3000);
  for (const it of ITEMS) { setScene(shot(it.name)); await wait(BEAT); }
  await new Promise<void>(r => { playDone = r; setScene({ kind: 'play' }); });
  setScene({ kind: 'end' });
  await wait(2600);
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
