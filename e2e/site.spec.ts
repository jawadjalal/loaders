import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const errors = (page: Page) => {
  const out: string[] = [];
  page.on('pageerror', e => out.push(e.message));
  page.on('console', m => { if (m.type() === 'error') out.push(m.text()); });
  return out;
};

// The moving art is aria-hidden (what it means is the status label), and text loaders pass through low
// opacities on purpose, so the page check skips .cl-art; 'still poses pass contrast' checks the art itself.
async function axe(page: Page, art = false) {
  // let the CSS transitions settle so contrast is measured on final colours
  await page.evaluate(() => Promise.all(document.getAnimations().filter(a => a instanceof CSSTransition).map(a => a.finished)));
  const b = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']);
  const r = await (art ? b : b.exclude('.cl-art')).analyze();
  const v = r.violations.map(x => `${x.id}: ${x.nodes.length} (${x.nodes[0]?.target.join(' ')})`);
  expect(v, v.join('\n')).toEqual([]);
}

test('the gallery draws every loader with no errors', async ({ page }) => {
  const errs = errors(page);
  await page.goto('/');
  const cells = page.locator('.cell');
  await expect(cells.first()).toBeVisible();
  expect(await cells.count()).toBeGreaterThanOrEqual(30);
  expect(await page.locator('.cell [role="status"]').count()).toBe(await cells.count());
  await page.mouse.wheel(0, 4000);
  await page.waitForTimeout(800);
  expect(errs).toEqual([]);
});

for (const theme of ['light', 'dark'] as const) {
  test(`axe finds nothing on the gallery, ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto('/');
    await expect(page.locator('.cell').first()).toBeVisible();
    await axe(page);
  });

  test(`axe finds nothing in the playground, ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto('/?l=orbit');
    await expect(page.locator('.panel.on')).toBeVisible();
    await axe(page);
  });
}

for (const theme of ['light', 'dark'] as const) {
  test(`still poses pass contrast, ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('.cell').first()).toBeVisible();
    // hold the reduced-motion breathe at full opacity: the pose is what we check
    await page.addStyleTag({ content: '.cl-still{animation:none!important}' });
    await axe(page, true);
  });
}

test('the playground opens, tunes and copies', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const errs = errors(page);
  await page.goto('/');
  const first = page.locator('.cell').first();
  const name = await first.getAttribute('data-name');
  await first.click();
  const panel = page.locator('.panel.on');
  await expect(panel).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`l=${name}`));

  const speed = panel.getByLabel('Speed');
  await speed.focus();
  for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowRight');
  await expect(panel.locator('pre')).toContainText('speed={1.5}');

  await panel.getByRole('tab', { name: 'HTML' }).click();
  await panel.getByRole('button', { name: 'copy' }).click();
  await expect(panel.getByRole('status').last()).toHaveText(/Copied/);
  const html = await page.evaluate(() => navigator.clipboard.readText());
  expect(html).toContain('loader(document.getElementById("loader"), def,');
  expect(html).not.toContain('export{');

  await panel.getByRole('tab', { name: 'Prompt' }).click();
  await panel.getByRole('button', { name: 'copy' }).click();
  await expect(panel.getByRole('button', { name: 'copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('npx shadcn@latest add');

  await page.keyboard.press('Escape');
  await expect(page.locator('.panel.on')).toHaveCount(0);
  expect(errs).toEqual([]);
});

test('the copied HTML runs on its own', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/?l=orbit');
  const panel = page.locator('.panel.on');
  await panel.getByRole('tab', { name: 'HTML' }).click();
  await panel.getByRole('button', { name: 'copy' }).click();
  await expect(panel.getByRole('button', { name: 'copied' })).toBeVisible();
  const html = await page.evaluate(() => navigator.clipboard.readText());
  const errs = errors(page);
  await page.setContent(`<!doctype html><body>${html}</body>`);
  await expect(page.locator('#loader[role="status"] canvas, #loader[role="status"] svg, #loader[role="status"] span span')).not.toHaveCount(0);
  expect(errs).toEqual([]);
});

test('surprise me opens a loader', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'surprise me' }).click();
  await expect(page.locator('.panel.on')).toBeVisible();
});

test('the perf page reports all loaders at once', async ({ page }) => {
  await page.goto('/perf.html');
  await page.waitForFunction(() => window.__perf?.().ready, null, { timeout: 20_000 });
  const p = await page.evaluate(() => window.__perf!());
  console.log(`perf: ${p.n} loaders, ${p.fps.toFixed(1)} fps, p95 ${p.p95.toFixed(1)} ms`);
  expect(p.n).toBeGreaterThanOrEqual(30);
  expect(p.fps).toBeGreaterThan(0);
});
