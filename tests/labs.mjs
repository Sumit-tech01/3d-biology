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
  await page.goto(server.resolvedUrls.local[0] + 'explorer');
  await by('Deltoid').waitFor();
  const metrics = () =>
    page.evaluate(() => ({
      ms: Math.round(performance.now()),
      heap: performance.memory?.usedJSHeapSize,
      bytes: performance
        .getEntriesByType('resource')
        .reduce((sum, x) => sum + x.transferSize, 0),
      slides: performance
        .getEntriesByType('resource')
        .filter((x) => /renal-|division.bin/.test(x.name)).length,
    }));
  const initial = await metrics();
  console.log('Atlas first label', initial);
  assert.equal(initial.slides, 0);
  assert.ok(initial.ms < 30000 && initial.bytes < 5000000);
  await click('Labs');
  await a11y();
  async function go(label) {
    await page.locator('.scalePath button').filter({ hasText: label }).click();
    await loaded();
  }
  await go('Human surface regions');
  await go('Urinary system');
  await go('Left kidney');
  await by('Exit isolation').waitFor();
  await shot('bioscale');
  await page.route(
    '**/data/renal-08.bin',
    (r) => r.fulfill({ body: 'bad slide' }),
    { times: 1 },
  );
  await go('Mouse kidney slide');
  await click('Slide unavailable · Retry');
  const field = page.locator('.field canvas');
  const sample = async () => {
    await field.waitFor();
    return field.evaluate(async (c) => {
      await new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(done)),
      );
      return c
        .getContext('2d')
        .getImageData(0, 0, 512, 512)
        .data.reduce((n, v, i) => n + (i % 4 === 0 ? v : 0), 0);
    });
  };
  const red = await sample();
  assert.ok(red > 0);
  await shot('microscope');
  await a11y();
  await click('605 nm');
  assert.equal(await sample(), 0);
  await click('605 nm');
  await page.getByLabel('Optical plane').press('ArrowRight');
  await page.locator('canvas[aria-label*="plane 9"]').waitFor();
  assert.notEqual(red, await sample());
  await page.getByLabel('Digital zoom').press('ArrowRight');
  await field.press('ArrowLeft');
  assert.match(await field.getAttribute('style'), /translate\(10%/);
  await click('Reset microscope');
  assert.equal(red, await sample());
  await click('View human kidney in 3D');
  await go('Generic cell cutaway');
  await go('Mitochondrion');
  await by('Exit isolation').waitFor();
  await click('Study guide');
  assert.equal(await page.locator('.gh h2').textContent(), 'Mitochondrion');
  await click('Labs');
  await click('Microscope');
  await page.locator('.slideChoice').last().click();
  assert.ok((await sample()) > 0);
  await click('View schematic cell');
  await click('Dental');
  assert.equal(await page.locator('.quadrant button').count(), 28);
  await click('FDI 11');
  await loaded();
  await by('Exit isolation').waitFor();
  assert.match(
    await page.locator('.tooth').innerText(),
    /Upper medial incisor/i,
  );
  await shot('dental');
  await a11y();
  await click('FDI 36');
  await loaded();
  assert.match(await page.locator('.tooth').innerText(), /Lower first molar/i);
  await click('Open tooth guide');
  assert.match(
    await page.locator('.gh h2').textContent(),
    /Lower first molar/i,
  );
  const end = await metrics();
  console.log('Post lab usage', end);
  assert.ok(end.heap < 400000000);
  await page.setViewportSize({ width: 390, height: 844 });
  await click('Navigation menu');
  await click('Labs');
  await click('Microscope');
  await page.locator('.slideChoice').first().click();
  assert.equal(await sample(), red);
  await shot('mobile-slide');
  assert.ok(
    await page
      .locator('dialog')
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  );
  await click('Close');
  assert.deepEqual(errors, []);
  console.log(
    'BioScale, microscopy, dental, responsive and resource-budget checks passed',
  );
} finally {
  await browser.close();
  await server.close();
}
