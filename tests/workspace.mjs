import { AxeBuilder } from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { existsSync, mkdirSync } from 'node:fs';
import { preview } from 'vite';
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
const browser = await chromium.launch({
  executablePath:
    process.env.CHROMIUM_PATH ||
    (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  args: ['--enable-unsafe-swiftshader'],
});
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('response', (r) => {
    if (!r.ok() && r.status() !== 304) errors.push(r.url());
  });
  const a11y = async () => {
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    for (const v of violations)
      errors.push([v.id, v.nodes[0].failureSummary, v.nodes[0].target]);
  };
  const by = (name) => page.getByRole('button', { name, exact: true }),
    click = (name) => by(name).click();
  const loaded = async () => {
    await page.waitForTimeout(180);
    await page.locator('.loading').waitFor({ state: 'hidden' });
  };
  const shot = async (name) => {
    if (process.env.CAPTURES) {
      mkdirSync(process.env.CAPTURES, { recursive: true });
      await page.screenshot({
        path: process.env.CAPTURES + '/' + name + '.png',
      });
    }
  };
  await page.addInitScript(() => {
    if (!localStorage.getItem('anatomia-saved'))
      localStorage.setItem('anatomia-saved', '["0","1:0","99:999"]');
  });
  await page.route('**/data/index.json', (r) => r.fulfill({ body: '[]' }), {
    times: 1,
  });
  await page.goto(server.resolvedUrls.local[0]);
  await click('Retry');
  await by('Deltoid').waitFor();
  await a11y();
  await click('Saved');
  assert.equal(await page.locator('dialog .list button').count(), 2);
  await page.keyboard.press('Escape');
  await click('Regions');
  await page
    .locator('.regions button')
    .filter({ hasText: 'Head' })
    .first()
    .click();
  await page.getByLabel('Filter region').fill('Frontal bone');
  await page
    .locator('.regions button')
    .filter({ hasText: 'Frontal bone' })
    .first()
    .click();
  await loaded();
  await click('Sources');
  assert.match(await page.locator('.evidence').innerText(), /Unreviewed/);
  await click('Exit isolation');
  await click('Systems');
  await click('View coverage');
  assert.equal(await page.locator('tbody tr').count(), 14);
  await click('Close');
  await click('Muscular');
  await by('Deltoid').waitFor();
  for (const [width, height, name] of [
    [820, 1100, 'tablet'],
    [390, 844, 'mobile'],
    [1440, 900, 'desktop'],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(400);
    await by('Deltoid').waitFor();
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    await shot(name);
    if (name === 'mobile') await a11y();
  }
  assert.deepEqual(errors, []);
  console.log(
    'Recovery, migration, regions, evidence and responsive checks passed',
  );
} finally {
  await browser.close();
  await server.close();
}
