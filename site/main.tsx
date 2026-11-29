import { StrictMode, useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ITEMS, fit, type Item } from './defs';
import { Playground, type Start } from './playground';
import { PALETTES } from './palettes';
import { REPO } from './exports';
import './captain-tokens.css';
import './site.css';

// the order on the wall: with the shaders' hero before the last two small groups, dense packing leaves no holes
const ORDER = ['Agents', 'Text', 'Generative', 'Physical', 'Shaders', 'Shapes', 'Progress'];
const WALL = [...ITEMS].sort((a, b) => ORDER.indexOf(a.group) - ORDER.indexOf(b.group));
const byName = (n: string | null) => ITEMS.find(i => i.name === n) ?? null;
const fromURL = () => byName(new URLSearchParams(location.search).get('l'))?.name ?? null;

function Cell({ item, first, open, onOpen }: { item: Item; first: boolean; open: boolean; onOpen: (n: string, el: HTMLElement) => void }) {
  return (
    <button
      type="button"
      className={item.hero ? 'cell hero' : item.def.aspect && item.def.aspect > 2 ? 'cell wide' : 'cell'}
      data-name={item.name}
      aria-label={`${item.title}, open in the playground`}
      aria-expanded={open}
      onClick={e => onOpen(item.name, e.currentTarget)}
    >
      <item.C size={fit(item.def, item.hero ? 360 : 180)} label={item.title} />
      {first && <span className="g" aria-hidden="true">{item.group}</span>}
      <span className="t" aria-hidden="true">{item.title}</span>
    </button>
  );
}

function App() {
  const [open, setOpen] = useState<string | null>(fromURL);
  const [last, setLast] = useState<string | null>(open);
  const [start, setStart] = useState<Start>({ nonce: 0 });
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const opener = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);
  // the panel mounts off screen, then slides in on the next frame
  useEffect(() => {
    if (!open) { setShown(false); return; }
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    return () => cancelAnimationFrame(id);
  }, [open]);

  const show = useCallback((name: string | null) => {
    setOpen(name);
    if (name) setLast(name);
    const u = new URL(location.href);
    if (name) u.searchParams.set('l', name); else u.searchParams.delete('l');
    history.replaceState(null, '', u);
  }, []);

  const onOpen = useCallback((name: string, el: HTMLElement) => { opener.current = el; setStart(s => ({ nonce: s.nonce + 1 })); show(name); }, [show]);
  const close = useCallback(() => { show(null); opener.current?.focus(); }, [show]);

  const surprise = () => {
    const it = ITEMS[Math.floor(Math.random() * ITEMS.length)];
    if (!it) return;
    const pal = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    opener.current = document.querySelector<HTMLElement>(`.cell[data-name="${it.name}"]`);
    setStart(s => ({ nonce: s.nonce + 1, seed: Math.floor(Math.random() * 1e6), palette: pal?.colors ?? null }));
    show(it.name);
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try { localStorage.setItem('cl-theme', dark ? 'dark' : 'light'); } catch { /* private mode */ }
  }, [dark]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape' && open) close(); };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [open, close]);

  const item = byName(last);
  return (
    <>
      <header className="top">
        <div>
          <h1>Captain loaders</h1>
          <p>{ITEMS.length} loading states for agents and apps. Free, MIT, typed, each one tiny.</p>
        </div>
        <nav className="links" aria-label="Site">
          <button type="button" className="link" onClick={surprise}>surprise me</button>
          <button type="button" className="link" onClick={() => setDark(d => !d)}>{dark ? 'light' : 'dark'}</button>
          <a className="link" href={REPO}>GitHub</a>
        </nav>
      </header>
      <main className={open ? 'is-open' : undefined}>
        <div className="wall">
          {WALL.map((i, k) => <Cell key={i.name} item={i} first={WALL[k - 1]?.group !== i.group} open={open === i.name} onOpen={onOpen} />)}
        </div>
      </main>
      <aside id="playground" className={open && shown ? 'panel on' : 'panel'} aria-label="Playground" inert={!open} hidden={!item}>
        {item && <Playground key={`${item.name}-${start.nonce}`} item={item} start={start} open={!!open} onClose={close} />}
      </aside>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
