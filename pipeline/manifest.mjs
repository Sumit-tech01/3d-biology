import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
const source = 'public/data/',
  path = 'src/atlas/manifest.json';
const read = (file) => readFileSync(source + file);
const groups = JSON.parse(read('index.json'));
const files = {};
for (const file of readdirSync(source).sort()) {
  const raw = read(file),
    digest = createHash('sha256').update(raw).digest('hex');
  const payload = file.endsWith('.bin') ? gunzipSync(raw) : raw;
  files[file] = { digest, bytes: raw.length, expanded: payload.length };
}
const coverage = groups.map((rows, s) => {
  const articles = JSON.parse(gunzipSync(read('a' + s + '.bin')));
  return {
    meshes: rows.length,
    linked: rows.filter(([id]) => articles[id]).length,
    missingRegion: rows.filter((a) => !a[4]).length,
    triangles: rows.reduce((n, a) => n + a[2] / 3, 0),
  };
});
const manifest = { version: 1, files, coverage };
if (process.argv.includes('--write'))
  writeFileSync(path, JSON.stringify(manifest, null, 2) + '\n');
else
  assert.deepEqual(
    manifest,
    JSON.parse(readFileSync(path)),
    'Unregistered or changed assets',
  );
console.log(Object.keys(files).length, 'asset digests checked');
