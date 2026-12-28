import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { preview } from 'vite';
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
let browser;
try {
  browser = await chromium.launch({
    executablePath:
      process.env.CHROMIUM_PATH ||
      (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
    args: ['--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({
    viewport: { width: 1366, height: 768 },
  });
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  await page.goto(server.resolvedUrls.local[0] + 'explorer');
  const button = (name) => page.getByRole('button', { name, exact: true });
  const click = async (name) => button(name).click();
  const snap = async (path) => {
    await page.waitForTimeout(160);
    await page.locator('.loading').waitFor({ state: 'hidden' });
    await page.waitForFunction(() =>
      document.querySelector('canvas')?.getContext('webgl2'),
    );
    let pixels = await page.locator('canvas').evaluate((c) => {
      const gl = c.getContext('webgl2'),
        p = new Uint8Array(c.width * c.height * 4);
      gl.readPixels(0, 0, c.width, c.height, gl.RGBA, gl.UNSIGNED_BYTE, p);
      let sum = 0;
      for (let i = 3; i < p.length; i += 4) if (p[i] > 0) sum++;
      return sum;
    });
    console.log(path, pixels, 'visible pixels');
    assert.ok(pixels > 500, path);
    if (process.env.SNAPSHOTS)
      await page.screenshot({ path: '/tmp/test-' + path + '.png' });
    return pixels;
  };
  await button('Deltoid').waitFor();
  const size = await snap('muscle');
  await click('Zoom in');
  assert.ok((await snap('zoom')) > size);
  await click('Reset view');
  await click('Hide labels');
  await button('Deltoid').waitFor({ state: 'hidden' });
  await click('Show labels');
  await page.locator('canvas').focus();
  for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowRight');
  await button('Deltoid').waitFor({ state: 'hidden' });
  await snap('rotated');
  await click('Reset view');
  await click('Deltoid');
  await page.getByText(/front portion of the deltoid/).waitFor();
  await click('Isolate structure');
  await snap('deltoid');
  await click('Save bookmark');
  await click('Sources');
  await page.locator('a[href*=wikipedia]').waitFor();
  await click('Exit isolation');
  await click('Saved');
  assert.match(await page.locator('dialog').innerText(), /deltoid muscle/);
  await click('Close');
  for (const term of ['Heart', 'Brain', 'Skull', 'Uterus', 'Sciatic nerve']) {
    await page.keyboard.press('/');
    await page.locator('dialog input').fill(term);
    await page.keyboard.press('Enter');
    await page.locator('.leave').waitFor();
    assert.equal(await page.locator('.gh h2').textContent(), term);
    await snap(term);
  }
  await click('Exit isolation');
  await snap('female');
  await click('Male');
  await snap('male');
  await click('Quizzes');
  for (let i = 0; i < 5; i++) {
    await page.locator('.answer').first().click();
    await page.locator('.correct').waitFor();
    await page.locator('.quiz .primary').click();
  }
  await page.getByText(/You scored/).waitFor();
  await click('Close');
  await click('Library');
  await page.locator('.tiles button').filter({ hasText: 'Human Cell' }).click();
  await snap('cell');
  await click('Nucleolus');
  await page.getByText(/This dense region/).waitFor();
  await click('Nervous');
  await snap('nerves');
  await click('Lymphatic');
  await snap('lymphatic');
  await click('Endocrine');
  await snap('endocrine');
  for (const name of ['Urinary', 'Joints', 'Digestive', 'Body Regions']) {
    await click(name);
    await snap(name);
  }
  await click('Skeletal');
  await click('Overlay Cardiovascular');
  await snap('overlay');
  await click('Hide Cardiovascular');
  await click('Muscular');
  await page.setViewportSize({ width: 390, height: 844 });
  await button('Body systems').waitFor();
  await snap('mobile');
  await click('Open guide');
  await click('Structures');
  await page.locator('.filter input').fill('Biceps brachii');
  await page.locator('.list button').first().click();
  await snap('arm');
  await click('Close guide');
  await click('Exit isolation');
  await click('Body systems');
  await click('Respiratory');
  await snap('mobile-lung');
  assert.deepEqual(errors, []);
  console.log('Browser workflow passed');
} finally {
  await browser?.close();
  await server.close();
}
