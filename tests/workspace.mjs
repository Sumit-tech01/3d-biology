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
  await page.goto(server.resolvedUrls.local[0] + 'explorer');
  await click('Retry');
  await by('Deltoid').waitFor();
  await a11y();
  await click('Saved');
  assert.equal(await page.locator('dialog .list button').count(), 2);
  const bookmarks = await page
    .getByText('Export bookmarks')
    .getAttribute('href');
  assert.equal(
    JSON.parse(decodeURIComponent(bookmarks.split(',')[1])).length,
    2,
  );
  page.once('dialog', (dialog) => dialog.accept());
  await click('Clear bookmarks');
  await page.getByText('No bookmarks yet').waitFor();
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
  const frame = async () => {
    await loaded();
    return page.locator('.viewer canvas').evaluate((canvas) => {
      const ctx = canvas.getContext('webgl2');
      const pixels = new Uint8Array(canvas.width * canvas.height * 4);
      ctx.readPixels(
        0,
        0,
        canvas.width,
        canvas.height,
        ctx.RGBA,
        ctx.UNSIGNED_BYTE,
        pixels,
      );
      let total = 0,
        hash = 0;
      const grid = Array(256 * 4).fill(0);
      for (let i = 3; i < pixels.length; i += 4) {
        if (pixels[i]) total++;
        const j = i >> 2,
          cell =
            4 *
            (Math.floor(((j / canvas.width) * 16) / canvas.height) * 16 +
              Math.floor(((j % canvas.width) * 16) / canvas.width));
        for (let c = 0; c < 4; c++) grid[cell + c] += pixels[i - c];
        hash = (Math.imul(hash, 31) + pixels[i] + pixels[i - 1]) >>> 0;
      }
      return { total, hash, grid };
    });
  };
  async function compare(ref) {
    const now = await frame();
    const difference =
      now.grid.reduce(
        (sum, value, i) => sum + Math.abs(value - ref.grid[i]),
        0,
      ) /
      (4 * 255 * ref.total);
    console.log('Normalized frame difference', difference);
    assert.ok(difference < 0.004);
  }
  const before = await frame();
  await click('Deltoid');
  await click('Dissection studio');
  await page
    .locator('.studio button')
    .filter({ hasText: /^Hide / })
    .click();
  await by('Deltoid').waitFor({ state: 'hidden' });
  await page
    .locator('.studio button')
    .filter({ hasText: /^Restore / })
    .click();
  await by('Deltoid').waitFor();
  await compare(before);
  const plane = page.getByLabel('Section plane');
  await plane.selectOption('Sagittal');
  const cut = await frame();
  assert.ok(cut.total > before.total * 0.35 && cut.total < before.total * 0.65);
  await page.getByLabel('Reverse cut').check();
  assert.notEqual((await frame()).hash, cut.hash);
  await click('Right');
  await plane.selectOption('Oblique');
  await page.getByLabel('Azimuth').press('ArrowLeft');
  await click('Front');
  await page.getByLabel('Resolution').selectOption('Economy');
  await page.getByLabel('Surface opacity').press('ArrowLeft');
  await loaded();
  await shot('section');
  await click('Zoom in');
  const target = await frame();
  await a11y();
  await click('Notebook');
  await page.getByLabel('Scene name').fill('Frontal study');
  await page.getByLabel('Study notes').fill('Identify the cut surfaces');
  await click('Save scene');
  await by('Frontal study').waitFor();
  const href = await page.getByText('Export notebook').getAttribute('href');
  assert.equal(
    JSON.parse(decodeURIComponent(href.split(',')[1]))[0].title,
    'Frontal study',
  );
  await page.reload();
  await by('Deltoid').waitFor();
  await click('Dissection studio');
  await click('Notebook');
  await click('Frontal study');
  await click('View tools');
  assert.equal(await plane.inputValue(), 'Oblique');
  assert.equal(await page.getByLabel('Azimuth').inputValue(), '44');
  await compare(target);
  await click('Reset studio');
  await compare(before);
  await click('Notebook');
  page.once('dialog', (dialog) => dialog.accept());
  await click('Delete Frontal study');
  await by('Frontal study').waitFor({ state: 'hidden' });
  await page.keyboard.press('Escape');
  await page.keyboard.press('/');
  await page.keyboard.type('Heart');
  await page.keyboard.press('Enter');
  await by('Exit isolation').waitFor();
  assert.equal(await page.locator('.gh h2').textContent(), 'Heart');
  console.log('Studio, keyboard workflow and saved frame restoration passed');
  assert.deepEqual(errors, []);
  console.log(
    'Recovery, migration, regions, evidence and responsive checks passed',
  );
} finally {
  await browser.close();
  await server.close();
}
