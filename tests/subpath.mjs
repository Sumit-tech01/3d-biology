import assert from 'node:assert/strict';
import { build, preview } from 'vite';
import { mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';
const outDir = mkdtempSync(join(tmpdir(), 'anatomia-subpath-'));
const config = { base: '/3d-biology/', build: { outDir }, logLevel: 'error' };
let server, browser;
try {
  await build(config);
  server = await preview({
    ...config,
    preview: { host: '127.0.0.1', port: 0 },
  });
  browser = await chromium.launch({
    executablePath:
      process.env.CHROMIUM_PATH ||
      (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
    args: ['--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage();
  const errors = [];
  page.setDefaultTimeout(20000);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => {
    if (!r.ok() && r.status() !== 304) errors.push(r.url());
  });
  const base = new URL('/3d-biology/', server.resolvedUrls.local[0]).href;
  const read = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem('anatomia-study-v2')));
  await page.goto(base);
  await page.getByRole('button', { name: 'Deltoid', exact: true }).waitFor();
  await page.getByRole('link', { name: 'Assessments' }).click();
  assert.equal(page.url(), base + '#/assessments');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Start 3D spotter' }).click();
  await page.locator('.choice:enabled').first().waitFor();
  assert.equal(await page.locator('.choice:enabled').count(), 4);
  const { active } = await read();
  assert.ok(active.deadline > 0);
  await page.reload();
  await page.locator('.choice:enabled').first().waitFor();
  assert.equal((await read()).active.deadline, active.deadline);
  await page.clock.setFixedTime(new Date(active.deadline + 1));
  await page.getByText('Spotter · 2 of 5').waitFor();
  assert.equal((await read()).results[0].choice, 'Time expired');
  await page.getByRole('link', { name: 'Biology Labs' }).click();
  await page.getByRole('button', { name: /Radiology Lab/ }).click();
  await page.locator('.scanSlice canvas').waitFor();
  await page.reload();
  await page.locator('.scanSlice canvas').waitFor();
  assert.equal(page.url(), base + '#/labs/radiology');
  assert.deepEqual(errors, []);
  console.log(
    'Static subpath, timed quiz deadline, timeout and MRI reload passed',
  );
} finally {
  await browser?.close();
  await server?.close();
  rmSync(outDir, { recursive: true, force: true });
}
