// Records film.html?rec=1 at 1920x1080, 30 fps, on a render box (never the Mac).
// It replaces the page clock (performance.now, Date, rAF, timers, every CSS and WAAPI animation) in every frame,
// iframes included, and steps it one video frame at a time, then screenshots, so every frame is exact.
// usage: node film-rec.mjs <url> <framesdir> [maxSeconds=46] [fps=30]
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { CLOCK } from './clock.mjs';

const [url, dir, MAX = '46', FPS = '30'] = process.argv.slice(2);
const fps = +FPS, dt = 1000 / fps, N = Math.round(+MAX * fps);
mkdirSync(dir, { recursive: true });

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
page.on('pageerror', e => console.log('PAGEERROR', e.message));
page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
await page.addInitScript(CLOCK);
await page.goto(url, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
for (let i = 0; i < 200 && !(await page.evaluate(() => !!window.__ready)); i++) await new Promise(r => setTimeout(r, 100));
await page.evaluate(() => { for (let i = 0; i < 4; i++) window.__step(33); });
await page.evaluate(() => { window.__film().catch(e => { console.error('FILM ' + e.message + ' ' + e.stack); window.__done = true; }); });
let f = 0, hold = -1;
for (; f < N; f++) {
  await page.evaluate(ms => window.__step(ms), dt);
  // let real timers inside the page (fetch, images, iframe loads) settle when the film asks
  const settle = await page.evaluate(() => +window.__settle || 0);
  if (settle) { await page.waitForTimeout(settle); await page.evaluate(() => { window.__settle = 0; }); }
  await page.screenshot({ path: `${dir}/${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 94 });
  if (hold < 0 && await page.evaluate(() => !!window.__done)) hold = 6;
  if (hold >= 0 && hold-- === 0) { f++; break; }
  if (f % 90 === 0) console.log('frame', f, '/', N);
}
writeFileSync(`${dir}/frames.txt`, String(f));
await browser.close();
console.log('done', f, 'frames');
