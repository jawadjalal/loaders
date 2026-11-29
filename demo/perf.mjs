// All 35 loaders at once, headless, at two cell sizes. Prints fps and p95 frame time over 5 s.
// usage (on a box): node perf.mjs [base=https://captain-loaders.vercel.app]
import { chromium } from 'playwright';
const base = process.argv[2] ?? 'https://captain-loaders.vercel.app';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const cell of [112, 200]) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1200 }, deviceScaleFactor: 1 });
  await page.goto(`${base}/perf?cell=${cell}&v=${Date.now()}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__perf && window.__perf().ready, null, { timeout: 30000 });
  await page.waitForTimeout(1000);
  const s = await page.evaluate(() => window.__perf());
  const all = await page.evaluate(() => Array.from(document.querySelectorAll('.perf-grid > div')).every(d => { const r = d.getBoundingClientRect(); return r.bottom <= innerHeight; }));
  console.log(`cell ${cell}px: ${s.n} loaders, ${s.fps.toFixed(1)} fps, p95 ${s.p95.toFixed(1)} ms, all on screen: ${all}`);
  await page.close();
}
await browser.close();
