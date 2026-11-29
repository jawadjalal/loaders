import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { PALETTE, type Easing } from '../src/core';
import { fit, type Item } from './defs';
import { PALETTES } from './palettes';
import { html, initial, preview, prompt, react, shadcn, type Tune } from './exports';

export interface Start { nonce: number; seed?: number; palette?: string[] | null }

const EASINGS: Easing[] = ['smooth', 'spring', 'snap', 'out', 'linear'];
const TABS = ['React', 'HTML', 'shadcn', 'Prompt'] as const;
type Tab = (typeof TABS)[number];

function Slider(props: { label: string; min: number; max: number; step: number; value: number; text: string; onChange: (v: number) => void }) {
  const id = useId();
  return (
    <div className="row">
      <label htmlFor={id}>{props.label}</label>
      <input id={id} type="range" min={props.min} max={props.max} step={props.step} value={props.value}
        aria-valuetext={props.text} onChange={e => props.onChange(+e.currentTarget.value)} />
      <output htmlFor={id}>{props.text}</output>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return <div className="row wide"><span className="lb">{label}</span><div className="ctl">{children}</div></div>;
}

export function Playground({ item, start, onClose }: { item: Item; start: Start; open: boolean; onClose: () => void }) {
  const box = fit(item.def, 300);
  const [s, setS] = useState<Tune>(() => ({ ...initial(item, box), seed: start.seed ?? null, palette: start.palette ?? null }));
  const [pseed] = useState(() => Math.floor(Math.random() * 1e6));
  const [tab, setTab] = useState<Tab>('React');
  const [said, setSaid] = useState('');
  const src = useRef<string | null>(null);
  const head = useRef<HTMLHeadingElement>(null);
  const set = (p: Partial<Tune>) => setS(o => ({ ...o, ...p }));
  const has = (k: Item['knobs'][number]) => item.knobs.includes(k);
  const own = item.def.palette ?? PALETTE;

  useEffect(() => { head.current?.focus({ preventScroll: true }); }, []);

  const getSource = async () => {
    if (src.current) return src.current;
    const r = await fetch(`/v/${item.name}.js`);
    if (!r.ok) throw new Error(`/v/${item.name}.js ${r.status}`);
    return (src.current = await r.text());
  };

  const shown = useMemo(() => ({ React: react(item, s), HTML: html(item, s), shadcn: shadcn(item), Prompt: prompt(item, s) })[tab], [item, s, tab]);

  const copy = async () => {
    let text = shown;
    try {
      if (tab === 'HTML') text = html(item, s, await getSource());
      await navigator.clipboard.writeText(text);
      setSaid(tab === 'Prompt' ? 'Copied the prompt' : `Copied the ${tab} code`);
    } catch {
      setSaid('Copy failed. Select the text and copy it.');
    }
    window.setTimeout(() => setSaid(''), 1800);
  };

  const max = item.def.text ? 120 : 280;
  const tabId = useId();

  return (
    <div className="pg">
      <div className="pg-head">
        <div>
          <h2 ref={head} tabIndex={-1}>{item.title}</h2>
          <p>{item.blurb}</p>
        </div>
        <button type="button" className="link" onClick={onClose} aria-label="Close the playground">close</button>
      </div>

      <div className="stage" data-stage>
        <item.C {...preview(s, pseed)} />
      </div>

      <div className="toggles" role="group" aria-label="Preview">
        <button type="button" className="link" onClick={() => set({ seed: Math.floor(Math.random() * 1e6) })}>new seed</button>
        <button type="button" className="link" aria-pressed={s.reduced} onClick={() => set({ reduced: !s.reduced })}>still pose</button>
        <button type="button" className="link" aria-pressed={s.done} onClick={() => set({ done: !s.done })}>done</button>
      </div>

      <div className="ctls">
        <Slider label="Size" min={16} max={max} step={1} value={s.size} text={`${s.size}px`} onChange={v => set({ size: v })} />
        <Slider label="Speed" min={.1} max={3} step={.05} value={s.speed} text={`${s.speed.toFixed(2)}×`} onChange={v => set({ speed: v })} />
        {has('density') && <Slider label="Density" min={0} max={1} step={.01} value={s.density} text={s.density.toFixed(2)} onChange={v => set({ density: v })} />}
        {has('stroke') && <Slider label="Stroke" min={.5} max={8} step={.25} value={s.stroke ?? 1.5} text={s.stroke == null ? 'auto' : `${s.stroke}px`} onChange={v => set({ stroke: v })} />}
        {has('progress') && (
          <Slider label="Progress" min={0} max={1} step={.01} value={s.progress ?? 0}
            text={s.progress == null ? 'loop' : `${Math.round(s.progress * 100)}%`} onChange={v => set({ progress: v })} />
        )}
        {has('progress') && s.progress != null && (
          <div className="row"><span /><button type="button" className="link" onClick={() => set({ progress: null })}>back to looping</button><span /></div>
        )}
        <Row label="Seed">
          <input className="field mono" type="number" inputMode="numeric" aria-label="Seed" value={s.seed ?? pseed}
            onChange={e => set({ seed: Math.max(0, Math.floor(+e.currentTarget.value || 0)) })} />
        </Row>

        {has('palette') && (
          <Row label="Colour">
            <div className="swatches" role="group" aria-label="Palette">
              {PALETTES.map(p => {
                const c = p.colors ?? own;
                const on = JSON.stringify(s.palette) === JSON.stringify(p.colors);
                return (
                  <button key={p.name} type="button" className="sw" aria-label={p.name} aria-pressed={on} onClick={() => set({ palette: p.colors })}>
                    {c.slice(0, 4).map((x, i) => <i key={i} style={{ background: x }} />)}
                  </button>
                );
              })}
              <input type="color" className="pick" aria-label="Custom first colour" value={(s.palette ?? own)[0] ?? '#2E5BFF'}
                onChange={e => { const v = e.currentTarget.value; set({ palette: [v, ...(s.palette ?? own).slice(1)] }); }} />
            </div>
          </Row>
        )}
        {has('easing') && (
          <Row label="Easing">
            <div className="seg" role="group" aria-label="Easing">
              {EASINGS.map(e => <button key={e} type="button" aria-pressed={s.easing === e} onClick={() => set({ easing: e })}>{e}</button>)}
            </div>
          </Row>
        )}
        <Row label="Label">
          <input className="field" aria-label="Label for screen readers" value={s.label} onChange={e => set({ label: e.currentTarget.value })} />
        </Row>
        {has('text') && (
          <Row label="Words">
            <input className="field" aria-label="Words to show, separated by |" placeholder="Thinking | Reading files | Writing tests"
              value={s.text} onChange={e => set({ text: e.currentTarget.value })} />
          </Row>
        )}
      </div>

      <div className="out">
        <div className="out-head">
          <div className="seg" role="tablist" aria-label="Copy as">
            {TABS.map(t => (
              <button key={t} type="button" role="tab" id={`${tabId}-${t}`} aria-selected={tab === t} aria-controls={`${tabId}-panel`} tabIndex={tab === t ? 0 : -1}
                onClick={() => setTab(t)}
                onKeyDown={e => {
                  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
                  const i = (TABS.indexOf(t) + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length;
                  const next = TABS[i]!;
                  setTab(next);
                  document.getElementById(`${tabId}-${next}`)?.focus();
                }}>{t}</button>
            ))}
          </div>
          <button type="button" className="ink" onClick={copy}>{said.startsWith('Copied') ? 'copied' : 'copy'}</button>
        </div>
        <pre id={`${tabId}-panel`} role="tabpanel" aria-labelledby={`${tabId}-${tab}`} tabIndex={0}><code>{shown}</code></pre>
        <span className="sr" role="status" aria-live="polite">{said}</span>
      </div>
    </div>
  );
}
