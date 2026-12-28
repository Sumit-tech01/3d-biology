import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { voxels, planes, dims, slice } from '../src/labs/volume.ts';
const file = readFileSync('public/data/icbm152.bin');
assert.equal(
  createHash('sha256').update(file).digest('hex'),
  '421a10e872fd6cadae7f61d358dffbcc1795a497d61ee76c5dda2503e1a1e9e6',
);
const raw = gunzipSync(file);
const data = voxels(
  raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength),
);
for (const p of planes) {
  const s = [121, 111, 80],
    expected = data[s[0] + 197 * (s[1] + 233 * s[2])];
  assert.ok(expected > 0);
  for (const reverse of [true, false]) {
    const x = reverse ? dims[p.x] - 1 - s[p.x] : s[p.x];
    assert.equal(
      slice(data, p, s[p.z], 255, 127.5, reverse)[
        4 * (x + (dims[p.y] - 1 - s[p.y]) * dims[p.x])
      ],
      expected,
    );
  }
  assert.throws(() => slice(data, p, dims[p.z], 20, 130, false));
}
assert.throws(() => voxels(new ArrayBuffer(352)));
console.log(
  'ICBM152 checksum, affine, slice indexing and orientation checks passed',
);
