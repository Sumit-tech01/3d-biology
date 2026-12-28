import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { planeFile, specimens, composite } from '../src/labs/specimens.ts';
const credits = readFileSync('public/credits.txt', 'utf8');
for (const [id, s] of Object.entries(specimens)) {
  assert.ok(
    s.rights === 'CC0' &&
      credits.includes(s.author.split(' · ')[0]) &&
      credits.includes(s.source),
  );
  const hash = createHash('sha256');
  for (let z = 1; z <= s.planes; z++) {
    const raw = gunzipSync(readFileSync('public/data/' + planeFile(id, z)));
    assert.equal(raw.length, s.bytes);
    hash.update(raw);
  }
  const expected = {
    renal: 'ba68dfe3b1048e39ed28cd2b94008f6574a8df032174037245c1cbdd28a1e7e4',
    division:
      '868c3327e26eb8e1d20fbf07c85713e9e868eba962419877bdb454bfc3418403',
  };
  assert.equal(hash.digest('hex'), expected[id]);
  assert.throws(() => planeFile(id, s.planes + 1));
}
const channels = new Uint16Array(3 * 512 * 512);
channels[0] = 4095;
assert.deepEqual(
  [...composite(channels, [true, true, true], 1).slice(0, 4)],
  [0, 0, 255, 255],
);
assert.deepEqual(
  [...composite(channels, [true, true, false], 1).slice(0, 4)],
  [0, 0, 0, 255],
);
console.log(
  'Microscopy attribution, precision, raw sample digests and wavelength mapping passed',
);
