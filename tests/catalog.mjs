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
import { questions } from '../src/infinity/questions.ts';
import { reviewed, readProfile, session } from '../src/infinity/store.ts';
const bank = questions(groups);
assert.equal(new Set(bank.map((x) => x.item.key)).size, 17);
for (const entry of bank) {
  assert.match(entry.source, /^https:\/\/openstax\.org\/books\//);
  assert.ok(bank.filter((q) => q.topic === entry.topic).length >= 4);
}
const id = bank[0].item.key,
  profile = readProfile();
const attempt = { id, choice: 'Heart', correct: true, at: 0 };
assert.throws(() => session.parse({ mode: 'Exam' }));
for (const days of [1, 3, 7, 14, 30, 30]) {
  Object.assign(profile, reviewed(profile, attempt));
  assert.equal(profile.queue[id].due, days * 86400000);
}
assert.equal(
  reviewed(profile, { ...attempt, correct: false }).queue[id].due,
  600000,
);
console.log(
  'Spotter references, legacy defaults and review intervals verified',
);
import { studyAction, actionSchema } from '../src/infinity/commands.ts';
const kidney = groups[6].find((x) => x.id === 'Kidney.l');
assert.equal(
  studyAction('Isolate the left kidney.', groups, null).action.key,
  kidney.key,
);
assert.equal(studyAction('show vessels', groups, kidney).action.type, 'pair');
assert.equal(
  studyAction('Show microscopy', groups, kidney).action.slide,
  'renal',
);
assert.equal(
  studyAction('Compare heart and brain', groups, null).action.type,
  'pair',
);
assert.equal(studyAction('show kidney', groups, null), null);
assert.equal(studyAction('arbitrary code', groups, null), null);
assert.throws(() => actionSchema.parse({ type: 'javascript' }));
