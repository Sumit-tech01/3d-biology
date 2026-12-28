import assert from 'node:assert/strict';
import { pathways } from '../src/labs/pathways.ts';
export async function verifyReferences({ p, frame, click, audit, shot, base }) {
  const command = async (text) => {
    await p.keyboard.press('/');
    await p.locator('dialog input').fill(text);
    await p.keyboard.press('Enter');
    await p.locator('dialog').waitFor({ state: 'hidden' });
  };
  await command('Isolate the left kidney');
  await p.getByRole('button', { name: 'Exit isolation' }).waitFor();
  await frame();
  await command('Show vessels');
  await frame();
  await frame(1);
  assert.match(
    await p.getByLabel('Left scene').inputValue(),
    /Left%20renal%20artery/,
  );
  await command('Compare heart and brain');
  await frame();
  await frame(1);
  assert.match(await p.getByLabel('Right scene').inputValue(), /Brain/);
  await p.goto(base + 'labs/embryology');
  await click('Later stage');
  await p.getByRole('heading', { name: 'Cleavage and implantation' }).waitFor();
  await click('Weeks 4–8');
  await shot('embryology');
  await click('Adult anatomy · Heart');
  await frame();
  await p.goto(base + 'labs/pathology');
  await click('Atherosclerosis');
  await click('In the artery wall');
  await p.getByText(/Correct/).waitFor();
  await shot('pathology');
  await p.goto(base + 'labs/skin');
  await click('Reading only');
  assert.equal(await p.locator('.lessonCards section').count(), 8);
  await click('3D surface');
  await shot('skin');
  await p
    .locator('.lessonCards section')
    .filter({ hasText: 'Toenail plate' })
    .getByRole('button', { name: 'Inspect Right' })
    .click();
  await frame();
  await p.goto(base + 'labs/radiology');
  const scan = p.locator('.scanSlice canvas');
  await scan.waitFor();
  await p.reload();
  await scan.waitFor();
  await shot('mri');
  await audit();
  const a = await scan.screenshot();
  await scan.press('ArrowUp');
  assert.notDeepEqual(a, await scan.screenshot());
  await p.getByLabel('Window width').press('Home');
  assert.notDeepEqual(a, await scan.screenshot());
  await click('Coronal');
  assert.equal(await scan.getAttribute('height'), '189');
  await click('Sagittal');
  assert.equal(await scan.getAttribute('width'), '233');
  await p.getByLabel('Reverse horizontal axis').check();
  await scan.click({ position: { x: 90, y: 90 } });
  await click('Reset image');
  assert.deepEqual(a, await scan.screenshot());
  await click('Inspect brain in 3D');
  await frame();
  await p.goto(base + 'labs/references');
  await p.getByLabel('Reference organ').waitFor();
  await p.reload();
  const first = await frame();
  assert.notEqual(first, await frame(1));
  await shot('reference-hearts');
  await audit();
  const selection = p.getByLabel('Reference structure');
  await selection.selectOption('UBERON:0002084');
  assert.notEqual(first, await frame());
  await p.getByLabel('Reference organ').selectOption('2');
  await frame();
  await frame(1);
  await shot('reference-kidneys');
  await selection.selectOption('UBERON:0004200');
  await frame();
  await frame(1);
  await p.goto(base + 'labs/molecular');
  const coords = async () => {
    const canvas = p.locator('.moleculeMount canvas').first();
    await canvas.waitFor();
    await p.locator('.coordinateStatus').waitFor({ state: 'hidden' });
    await p.waitForTimeout(180);
    const image = await canvas.screenshot();
    assert.ok(image.length > 12000, 'Expected visible molecular geometry');
    return image;
  };
  const hb = await coords();
  await p.reload();
  await coords();
  await shot('molecular');
  await audit();
  await p.locator('.viewportMol').press('ArrowRight');
  assert.notDeepEqual(hb, await coords());
  await p.getByLabel('Molecular chain').selectOption('B');
  const chain = await coords();
  assert.notDeepEqual(chain, hb);
  await click('Ball and stick');
  assert.notDeepEqual(chain, await coords());
  await click('Surface');
  assert.notDeepEqual(chain, await coords());
  await shot('molecular-surface');
  const record = p.getByLabel('Structure record');
  for (const id of ['1BNA', '1EHZ']) {
    await record.selectOption(id);
    await coords();
    await shot(id === '1EHZ' ? 'rna' : 'dna');
  }
  await p.goto(base + 'labs/bioscale');
  const category = p.getByLabel('Biological pathway');
  for (const [i, path] of pathways.entries()) {
    await category.selectOption(String(i));
    for (const [j, step] of path.steps.entries()) {
      if (step.slide) continue; // slide navigation and corruption recovery are in labs.mjs
      await p.locator('.scalePath button').nth(j).click();
      if (step.molecule) {
        assert.equal(await record.inputValue(), step.molecule);
        await coords();
        await click('BioScale Navigator');
        assert.equal(await category.inputValue(), String(i));
      } else {
        await p
          .locator('.pathNote h3')
          .getByText(step.label, { exact: true })
          .waitFor();
        if (step.s !== undefined) await frame();
        if (i === 1 && step.id === 'Left ventricle') await shot('heart-path');
      }
    }
    console.log('Verified pathway', path.title);
  }
}
