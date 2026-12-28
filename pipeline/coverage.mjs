import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import {
  catalog,
  systemIds,
  toothCode,
  articleSchema,
} from '../src/atlas/catalog.ts';
import { provenance } from '../src/atlas/evidence.ts';
const groups = catalog(
  JSON.parse(readFileSync('public/data/index.json')),
  JSON.parse(readFileSync('src/assemblies.json')),
);
const table = [
  [
    'stable_key',
    'view',
    'source_name',
    'region',
    'side',
    'representation',
    'triangles',
    'assembly_members',
    'article_topic',
    'article_url',
    'source',
    'version',
    'FDI',
    'review',
  ],
];
const coverage = JSON.parse(readFileSync('src/atlas/manifest.json')).coverage;
const report = readFileSync('docs/ANATOMY_COVERAGE.md', 'utf8');
const totals = {
  records: 0,
  assemblies: 0,
  triangles: 0,
  linked: 0,
  unplaced: 0,
  teeth: 0,
};
for (const [s, items] of groups.entries()) {
  const source = provenance(s);
  const articles = articleSchema.parse(
    JSON.parse(gunzipSync(readFileSync('public/data/a' + s + '.bin'))),
  );
  const summary = coverage[s];
  const assemblies = items.filter((x) => x.members).length;
  assert.ok(
    report.includes(
      '|' + summary.meshes + '|' + assemblies + '|' + summary.linked + '|',
    ),
    systemIds[s] + ' documentation has changed',
  );
  for (const x of items) {
    const entry = x.members ? null : articles[x.id];
    const fdi = s === 1 ? toothCode(x.id) : null;
    if (x.members) totals.assemblies++;
    else {
      totals.records++;
      totals.triangles += x.m / 3;
      if (!x.region) totals.unplaced++;
      if (entry) totals.linked++;
      if (fdi) totals.teeth++;
    }
    table.push([
      x.key,
      systemIds[s],
      x.id,
      x.region,
      x.side,
      x.members ? 'assembly' : s === 11 ? 'schematic' : 'mesh',
      x.members ? '' : x.m / 3,
      x.members?.map((i) => items[i].key).join(' '),
      entry?.[2],
      entry?.[1],
      source.label,
      source.version,
      fdi,
      x.review,
    ]);
  }
}
assert.deepEqual(totals, {
  records: 3172,
  assemblies: 35,
  triangles: 6342520,
  linked: 2683,
  unplaced: 130,
  teeth: 28,
});
function quote(value) {
  const text = String(value ?? '');
  // Protect spreadsheet readers from formulas in upstream strings.
  return (
    '"' +
    (/^[\s]*[=+@-]/.test(text) ? "'" : '') +
    text.replaceAll('"', '""') +
    '"'
  );
}
const csv = table.map((row) => row.map(quote).join(',')).join('\n') + '\n';
const path = 'docs/atlas-inventory.csv';
if (process.argv.includes('--write')) writeFileSync(path, csv);
else
  assert.ok(
    readFileSync(path, 'utf8') === csv,
    'Update and review atlas inventory',
  );
console.log('Verified scientific inventory', totals);
