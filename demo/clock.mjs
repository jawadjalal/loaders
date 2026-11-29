// The virtual clock film-rec.mjs and shots.mjs inject: performance.now, Date, rAF, timers and WAAPI only move on window.__step(ms).
export const CLOCK = () => {
  let now = 0; const t0 = Date.now();
  let raf = [], rid = 1, timers = [], tid = 1;
  performance.now = () => now;
  Date.now = () => t0 + now;
  window.requestAnimationFrame = cb => { raf.push({ id: rid, cb }); return rid++; };
  window.cancelAnimationFrame = id => { raf = raf.filter(r => r.id !== id); };
  window.setTimeout = (fn, ms = 0, ...a) => { timers.push({ id: tid, at: now + Math.max(0, +ms || 0), fn, a }); return tid++; };
  window.clearTimeout = id => { timers = timers.filter(t => t.id !== id); };
  window.setInterval = (fn, ms = 0, ...a) => { const id = tid++; timers.push({ id, at: now + Math.max(1, +ms || 1), every: Math.max(1, +ms || 1), fn, a }); return id; };
  window.clearInterval = window.clearTimeout;
  const seen = new WeakMap();
  window.__step = ms => {
    const end = now + ms;
    for (;;) {
      timers.sort((a, b) => a.at - b.at);
      const t = timers[0]; if (!t || t.at > end) break;
      now = Math.max(now, t.at);
      if (t.every) t.at += t.every; else timers.shift();
      try { typeof t.fn === 'function' ? t.fn(...t.a) : 0; } catch (e) { console.error(e); }
    }
    now = end;
    const q = raf; raf = [];
    for (const r of q) { try { r.cb(now); } catch (e) { console.error(e); } }
    for (const a of document.getAnimations()) {
      if (!seen.has(a)) { seen.set(a, now); a.pause(); }
      const t = now - seen.get(a), tm = a.effect && a.effect.getComputedTiming();
      const total = tm ? tm.endTime : 0;
      if (t >= total && isFinite(total)) { try { a.finish(); } catch (e) { a.currentTime = total; } } else a.currentTime = t;
    }
    // nested frames (the playground iframe) run on the same clock
    for (const f of Array.from(document.querySelectorAll('iframe'))) { try { f.contentWindow && f.contentWindow.__step && f.contentWindow.__step(ms); } catch (e) {} }
  };
};
