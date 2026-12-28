import assert from 'node:assert/strict';

import { createServer } from 'node:http';
import { existsSync, createReadStream } from 'node:fs';
import { chromium } from 'playwright';
const browser = await chromium.launch({
  executablePath:
    process.env.CHROMIUM_PATH ||
    (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  args: ['--enable-unsafe-swiftshader'],
});
const server = createServer((req, res) => {
  if (req.url !== '/') {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  createReadStream(process.argv[2] || 'Anatomia-Workspace.html').pipe(res);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  page.on('console', (m) => {
    if (m.type() === 'error') {
      console.log(m.text().slice(0, 180));
      errors.push(m.text().slice(0, 180));
    }
  });
  page.on('request', (r) => {
    if (/^https?:/.test(r.url()) && !r.isNavigationRequest())
      errors.push(r.url().slice(0, 160));
  });
  await page.goto('http://127.0.0.1:' + server.address().port + '/', {
    timeout: 60000,
  });
  await page.context().setOffline(true);
  const by = (name) => page.getByRole('button', { name, exact: true });
  await by('Open explorer').click();
  await by('Deltoid').waitFor();
  assert.ok(
    await page.locator('.logo img').evaluate((x) => x.naturalWidth > 0),
  );
  await by('Labs').click();
  await by('Microscope').click();
  await page.locator('.slideChoice').first().click();
  await page.locator('.field canvas').waitFor();
  await by('View human kidney in 3D').click();
  await by('Exit isolation').waitFor();
  await page.locator('.loading').waitFor({ state: 'hidden' });
  const labs = () => page.getByRole('link', { name: 'Biology Labs' }).click();
  await labs();
  await page.getByRole('button', { name: /Molecular Lab/ }).click();
  await page.locator('.moleculeMount canvas').first().waitFor();
  await page.locator('.coordinateStatus').waitFor({ state: 'hidden' });
  await labs();
  await page.getByRole('button', { name: /Radiology Lab/ }).click();
  await page.locator('.scanSlice canvas').waitFor();
  await labs();
  await page.getByRole('button', { name: /Reference anatomy/ }).click();
  await page.locator('.comparePane canvas').last().waitFor();
  await page.locator('.loading').first().waitFor({ state: 'hidden' });
  await page.getByRole('link', { name: 'Scientific Sources' }).click();
  await by('About this build').click();
  console.log(await page.locator('dialog').innerText());
  assert.deepEqual(errors, []);
  console.log(
    'Network-disabled file preview opened the atlas, microscope, kidney, molecular structure, MRI and HRA references',
  );
} finally {
  server.close();
  await browser.close();
}
