// Stills of every film scene (film.html?at=<i>|tune|end) for checking framing before a take. Runs on a render box.
// The page runs on the stepped clock, so each still is the frame half a beat into its shot.
// usage: node shots.mjs <base url> <outdir> <count>
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { CLOCK } from './clock.mjs';

const [base, dir, COUNT = '24'] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
page.on('pageerror', e => console.log('PAGEERROR', e.message));
await page.addInitScript(CLOCK);
const step = (n, ms = 1000 / 30) => page.evaluate(([n, ms]) => { for (let i = 0; i < n; i++) window.__step(ms); }, [n, ms]);
for (const at of [...Array.from({ length: +COUNT }, (_, i) => String(i)), 'tune', 'end']) {
  await page.goto(`${base}/film?rec=1&at=${at}&v=${Date.now()}`, { waitUntil: 'networkidle' });
  for (let i = 0; i < 200 && !(await page.evaluate(() => !!window.__ready)); i++) await page.waitForTimeout(100);
  await step(4);
  if (at === 'tune' && (await page.evaluate(() => !!window.__tune))) {
    await page.evaluate(() => { void window.__tune(); });
    for (const [n, tag] of [[30, 'a'], [45, 'b'], [45, 'c'], [60, 'd']]) {
      await step(n);
      await page.screenshot({ path: `${dir}/tune-${tag}.jpg`, type: 'jpeg', quality: 80 });
    }
    continue;
  }
  await step(20);
  await page.screenshot({ path: `${dir}/${at.padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 });
}
await browser.close();
console.log('shots done');
