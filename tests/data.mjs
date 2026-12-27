import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { landmarks } from '../src/labels.js';
import { systems } from '../src/lessons.js';
const get = (name) => readFileSync('public/data/' + name);
const groups = JSON.parse(get('index.json'));
assert.equal(groups.length, systems.length);
let count = 0,
  refs = 0;
for (const [s, entries] of groups.entries()) {
  const articles = JSON.parse(gunzipSync(get('a' + s + '.bin')));
  refs += entries.filter(([key]) => articles[key]).length;
  for (const article of Object.values(articles)) {
    assert.ok(article[0].length);
    if (article[1])
      assert.equal(new URL(article[1]).hostname, 'en.wikipedia.org');
  }
  for (const [id] of landmarks[s])
    assert.ok(
      entries.some(([name]) => id === name),
      id,
    );
  for (const suffix of s < 4 ? ['', 's'] : ['']) {
    const data = gunzipSync(get(s + suffix + '.bin'));
    const sizes = suffix
      ? JSON.parse(get(s + 's.json'))
      : entries.map((a) => a.slice(1, 3));
    assert.equal(sizes.length, entries.length);
    let offset = 0;
    for (const [n, m] of sizes) {
      assert.ok(n >= 3 && m >= 3 && m % 3 === 0);
      offset += n * 8;
      for (let i = 0; i < m; i++)
        if (data.readUInt16LE(offset + i * 2) >= n)
          assert.fail('Invalid index for ' + s);
      offset += m * 2;
    }
    assert.equal(data.length, offset);
  }
  count += entries.length;
}
const assemblies = JSON.parse(readFileSync('src/assemblies.json'));
for (const [s, name, list] of assemblies) {
  assert.ok(list.length > 0, name);
  for (const i of list) assert.ok(groups[s][i], name);
}
console.log(
  count,
  'meshes,',
  refs,
  'linked entries,',
  assemblies.length,
  'assemblies checked',
);
