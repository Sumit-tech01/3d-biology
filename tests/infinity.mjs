import { verifyReferences } from './references.mjs';
import { AxeBuilder } from '@axe-core/playwright';
import { chromium } from 'playwright';
import { preview } from 'vite';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync } from 'node:fs';
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
const browser = await chromium.launch({
  executablePath:
    process.env.CHROMIUM_PATH ||
    (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  args: ['--enable-unsafe-swiftshader'],
});
const base = server.resolvedUrls.local[0];
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  reducedMotion: 'reduce',
});
const p = await context.newPage();
const errors = [];
p.on('pageerror', (e) => {
  console.error(e);
  errors.push(e.message);
});
p.on('console', (m) => {
  if (m.type() === 'error') {
    console.error(m.text().slice(0, 220));
    errors.push(m.text().slice(0, 220));
  }
});
p.on('response', (r) => {
  if (!r.ok() && r.status() !== 304) errors.push(r.url());
});
p.setDefaultTimeout(18000);
const by = (name) => p.getByRole('button', { name, exact: true });
const click = (name) => {
  if (process.env.TRACE) console.log(name);
  return by(name).click();
};
const link = (name) => p.getByRole('link', { name, exact: true }).click();
const ready = async () => {
  await p.locator('.viewer canvas').first().waitFor();
  await p.locator('.loading').first().waitFor({ state: 'hidden' });
  await p.evaluate(
    () =>
      new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(done)),
      ),
  );
};
async function shot(name) {
  console.log('Verified', name);
  if (!process.env.CAPTURES) return;
  mkdirSync(process.env.CAPTURES, { recursive: true });
  await p.screenshot({ path: process.env.CAPTURES + '/' + name + '.png' });
}
async function frame(idx = 0) {
  await ready();
  return p
    .locator('.viewer canvas')
    .nth(idx)
    .evaluate((c) => {
      const gl = c.getContext('webgl2');
      const buf = new Uint8Array(c.width * c.height * 4);
      gl.readPixels(0, 0, c.width, c.height, gl.RGBA, gl.UNSIGNED_BYTE, buf);
      let hash = 0,
        count = 0;
      for (let i = 3; i < buf.length; i += 4)
        if (buf[i]) {
          hash = (Math.imul(hash, 31) + buf[i] + buf[i - 1]) >>> 0;
          count++;
        }
      if (count < 400) throw Error('Empty 3D frame');
      return hash;
    });
}
async function audit() {
  const { violations } = await new AxeBuilder({ page: p })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  for (const v of violations) {
    let issue = [p.url(), v.id, v.nodes[0].target, v.nodes[0].failureSummary];
    errors.push(issue);
    console.error(issue);
  }
}
const data = () =>
  p.evaluate(() => JSON.parse(localStorage.getItem('anatomia-study-v2')));
try {
  await p.goto(base);
  await by('Deltoid').waitFor();
  const metrics = await p.evaluate(() => ({
    ms: Math.round(performance.now()),
    heap: performance.memory?.usedJSHeapSize,
    bytes: performance
      .getEntriesByType('resource')
      .reduce((n, f) => n + f.transferSize, 0),
    slides: performance
      .getEntriesByType('resource')
      .filter((r) =>
        /renal-|division.bin|4HHB|1BNA|1EHZ|hra-|icbm152|Molecular-/.test(
          r.name,
        ),
      ).length,
  }));
  console.log('Home first label', metrics);
  assert.equal(metrics.slides, 0);
  const home = await frame();
  await shot('home');
  await audit();
  await p.locator('.viewer canvas').press('ArrowLeft');
  assert.notEqual(home, await frame());
  await click('Open explorer');
  await by('Deltoid').waitFor();
  await ready();
  await shot('explorer');
  await click('Expand Cardiovascular tree');
  await p
    .locator('.branches summary')
    .filter({ hasText: /^Heart$/ })
    .click();
  await click('Isolate Heart');
  await frame();
  await click('Muscular');
  await by('Deltoid').waitFor();
  await click('Deltoid');
  await click('Notes');
  await p.getByLabel('Personal notes').fill('Revisit this attachment');
  await click('Multi-select');
  await click('Rectus abdominis');
  await click('Layers');
  await p.getByText('Selected · 2').waitFor();
  const selection = await frame();
  await click('Ghost surroundings');
  assert.notEqual(selection, await frame());
  await click('Hide selection');
  await p.getByText('Hidden · 2').waitFor();
  await click('Undo');
  await p.getByText('Selected · 2').waitFor();
  await click('Redo');
  await click('Restore all');
  await p.getByText('Hidden · 0').waitFor();
  const solid = await frame();
  const opacity = p.getByLabel('Muscular opacity');
  await opacity.press('Home');
  assert.equal(await opacity.inputValue(), '5');
  assert.notEqual(solid, await frame());
  await click('Reset layer opacity');
  await p.getByLabel('Camera orientation').selectOption('Back');
  assert.notEqual(solid, await frame());
  await click('Perspective');
  await click('Systems');
  await click('Whole body');
  await frame();
  await click('Layers');
  assert.equal(await p.locator('.layerSlider').count(), 6);
  await shot('whole-body');
  await click('Systems');
  await click('Muscular');
  await link('Virtual Dissection');
  const plane = p.getByLabel('Section plane');
  const uncut = await frame();
  await plane.selectOption('Sagittal');
  assert.notEqual(uncut, await frame());
  await shot('dissection');
  await click('Save to scene notebook');
  await p.getByLabel('Scene name').fill('Midline');
  await click('Save scene');
  await by('Midline').waitFor();
  await link('My Workspace');
  await p.getByText('Revisit this attachment').waitFor();
  await p.getByRole('button', { name: /Midline.*Restore scene/ }).click();
  await click('View tools');
  assert.equal(await plane.inputValue(), 'Sagittal');
  await click('Compare');
  const left = p.getByLabel('Left scene'),
    right = p.getByLabel('Right scene');
  await left.selectOption('Heart');
  await right.selectOption('Left lung');
  const a = await frame(),
    b = await frame(1);
  assert.notEqual(a, b);
  await p.locator('.viewer canvas').first().press('ArrowRight');
  assert.notEqual(a, await frame());
  assert.notEqual(b, await frame(1));
  await click('Swap');
  await ready();
  assert.equal(await left.inputValue(), 'Left lung');
  await shot('comparison');
  await audit();
  await link('Biology Labs');
  await p.locator('.labLinks button').first().click();
  await p.locator('.scalePath').waitFor();
  await frame();
  await shot('cell');
  await p.locator('.scalePath button').filter({ hasText: 'Nucleus' }).click();
  await by('Exit isolation').waitFor();
  await frame();
  await link('Assessments');
  await p.getByLabel('Topic').selectOption('Trunk');
  await click('Start 3D spotter');
  for (let i = 0; i < 5; i++) {
    await p.getByText('Spotter · ' + (i + 1) + ' of 5').waitFor();
    await frame();
    assert.equal(await p.locator('.viewer .tag').count(), 0);
    assert.equal(await p.locator('.choice:enabled').count(), 4);
    if (!i) {
      await shot('assessment');
      await audit();
    }
    if (i === 1) {
      await click('Save and exit');
      await p.reload();
      await click('Resume practice');
      await frame();
      assert.equal((await data()).active.answers.length, 1);
    }
    await p.locator('.choice').first().click();
  }
  await by('New session').waitFor();
  assert.equal((await data()).sessions[0].total, 5);
  assert.equal(Object.keys((await data()).queue).length, 5);
  assert.equal(await p.getByRole('link', { name: /OpenStax/ }).count(), 5);
  await click('New session');
  await click('Flashcards');
  await frame();
  await click('Reveal answer');
  await click('Needs work');
  await p.getByText('Flashcards · 2 of 5').waitFor();
  await link('Coverage');
  await p.locator('.inventory').waitFor();
  await shot('coverage');
  await audit();
  assert.equal(await p.locator('.inventory tbody tr').count(), 14);
  await p.getByLabel('Coverage filter').selectOption('diagram');
  assert.equal(await p.locator('.inventory tbody tr').count(), 1);
  await link('Scientific Sources');
  await click('About this build');
  await p.getByText(/Release 2.0/).waitFor();
  await click('Close');
  await link('Medical University');
  await click('Calculate cardiac output');
  const output = p.locator('output');
  assert.equal(await output.textContent(), '4.9 L/min');
  await p.getByLabel('Heart rate').press('ArrowRight');
  assert.equal(await output.textContent(), '4.97 L/min');
  await shot('physiology');
  for (const slug of [
    'explorer',
    'dissection',
    'compare',
    'labs',
    'labs/cell',
    'labs/bioscale',
    'labs/histology',
    'labs/dental',
    'labs/skin',
    'labs/embryology',
    'labs/pathology',
    'labs/physiology',
    'university',
    'assessments',
    'workspace',
    'sources',
    'coverage',
  ]) {
    await p.goto(base + slug);
    await p.locator('.content').waitFor();
    await p.reload();
    await p.locator('.content .page, .content main').first().waitFor();
    assert.equal(await p.getByText('Find your study area').count(), 0);
    if (
      [
        'explorer',
        'dissection',
        'compare',
        'labs/cell',
        'labs/dental',
        'labs/histology',
        'labs/bioscale',
        'assessments',
      ].includes(slug)
    )
      await frame();
    console.log('Direct reload', slug);
  }
  await verifyReferences({ p, frame, click, audit, shot, base });
  await p.setViewportSize({ width: 820, height: 1024 });
  await p.goto(base);
  await frame();
  await shot('tablet');
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto(base);
  await frame();
  await shot('mobile');
  await audit();
  assert.ok(
    await p
      .locator('.content')
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  );
  await click('Open explorer');
  await by('Deltoid').waitFor();
  await frame();
  await shot('mobile-explorer');
  await click('Navigation menu');
  await link('Assessments');
  await frame();
  await shot('mobile-practice');
  assert.deepEqual(errors, []);
  console.log(
    'Infinity route, model, mobile, practice, accessibility and persistence checks passed',
  );
} finally {
  await browser.close();
  await server.close();
}
