import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import {
  articleSchema,
  catalog,
  migrate,
  localKey,
  systemKey,
  toothCode,
} from '../src/atlas/catalog.ts';
import { provenance } from '../src/atlas/evidence.ts';
const read = (f) => JSON.parse(readFileSync(f));
const raw = read('public/data/index.json');
const groups = catalog(raw, read('src/assemblies.json')),
  all = groups.flat();
assert.equal(all.length, 3207);
assert.equal(new Set(all.map((x) => x.key)).size, all.length);
assert.deepEqual(
  migrate(['0', '3:5', '3:5', null, '1000:3', all[0].key], groups),
  [systemKey(0), groups[3][5].key, all[0].key],
);
assert.equal(localKey(3, groups[3][5].id), groups[3][5].key);
assert.deepEqual(migrate({ invalid: true }, groups), []);
assert.throws(() => catalog(null, []));
assert.throws(() => catalog(raw, [[5, 'Dangling', [999]]]));
assert.equal(
  new Set(groups[1].map((x) => toothCode(x.id)).filter(Boolean)).size,
  28,
);
assert.equal(toothCode('Lower first molar tooth.r'), '46');
assert.equal(toothCode('Upper medial incisor.l'), '21');
for (let s = 0; s < groups.length; s++) {
  const e = provenance(s);
  assert.ok(
    e.label && e.limit && e.version && e.rights && e.url.startsWith('https://'),
  );
  articleSchema.parse(
    JSON.parse(gunzipSync(readFileSync('public/data/a' + s + '.bin'))),
  );
}
console.log('Catalog, source, tooth mapping and bookmark checks passed');
