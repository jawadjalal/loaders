// All loaders at once, with the frame rate and the 95th percentile frame time over the last 5 s.
// window.__perf() returns the latest numbers for automation.
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ITEMS, fit } from './defs';
import './captain-tokens.css';
import './site.css';

interface Stat { fps: number; p95: number; frames: number; n: number; ready: boolean }
declare global { interface Window { __perf?: () => Stat } }

// ?cell=200 draws every loader bigger, to measure the cost at gallery sizes
const CELL = Math.max(64, Math.min(400, +(new URLSearchParams(location.search).get('cell') ?? 112) || 112));

function Perf() {
  const [stat, setStat] = useState<Stat>({ fps: 0, p95: 0, frames: 0, n: ITEMS.length, ready: false });
  useEffect(() => {
    let last = 0, id = 0, t0 = 0;
    const d: { at: number; dt: number }[] = [];
    let cur = stat;
    window.__perf = () => cur;
    const f = (now: number) => {
      if (!t0) t0 = now;
      if (last) d.push({ at: now, dt: now - last });
      last = now;
      while (d.length && d[0]!.at < now - 5000) d.shift();
      id = requestAnimationFrame(f);
    };
    id = requestAnimationFrame(f);
    const iv = window.setInterval(() => {
      if (!d.length) return;
      const span = d[d.length - 1]!.at - d[0]!.at + d[0]!.dt;
      const sorted = d.map(x => x.dt).sort((a, b) => a - b);
      cur = { fps: (d.length / span) * 1000, p95: sorted[Math.floor(sorted.length * .95)] ?? 0, frames: d.length, n: ITEMS.length, ready: performance.now() - t0 > 5000 };
      setStat(cur);
    }, 500);
    return () => { cancelAnimationFrame(id); clearInterval(iv); };
  }, []);
  return (
    <main className="perf">
      <h1>All loaders at once</h1>
      <p aria-live="off">{stat.n} loaders · {stat.fps.toFixed(1)} fps · p95 frame {stat.p95.toFixed(1)} ms{stat.ready ? '' : ' · measuring'}</p>
      <div className="perf-grid" style={{ gridTemplateColumns: `repeat(auto-fill, ${CELL}px)` }}>
        {ITEMS.map(i => <div key={i.name} style={{ width: CELL, height: CELL }}><i.C size={fit(i.def, CELL)} label={i.title} /></div>)}
      </div>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<Perf />);
