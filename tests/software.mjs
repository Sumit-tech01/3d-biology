import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { preview } from 'vite';
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
const browser = await chromium.launch({
  executablePath:
    process.env.CHROMIUM_PATH ||
    (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  args: ['--disable-webgl'],
});
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(server.resolvedUrls.local[0] + 'explorer');
  const button = (name) => page.getByRole('button', { name, exact: true });
  await button('Deltoid').waitFor();
  await button('Dissection studio').click();
  await page.locator('aside.studio').waitFor();
  async function pixels() {
    return page.locator('.viewer canvas').evaluate(async (c) => {
      await new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(done)),
      );
      const pixels = c
        .getContext('2d')
        .getImageData(0, 0, c.width, c.height).data;
      let count = 0;
      for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) count++;
      return count;
    });
  }
  const full = await pixels();
  await page.getByLabel('Section plane').selectOption('Sagittal');
  const cut = await pixels();
  assert.ok(full > 500 && cut > full * 0.35 && cut < full * 0.65);
  await button('Reset studio').click();
  assert.equal(await pixels(), full);
  assert.deepEqual(errors, []);
  console.log('Software renderer on mobile', full, 'pixels, clipped', cut);
} finally {
  await browser.close();
  await server.close();
}
