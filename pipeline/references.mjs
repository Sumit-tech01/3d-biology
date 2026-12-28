import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Vector3 } from 'three';
const base = 'https://raw.githubusercontent.com/hubmapconsortium/hra-kg/';
const release = '7950003fff8a837f252551eb777055cfd8186e6d';
const archive = 'ac5fc7cd74451c24b0cd4117b72ced15d194cb6a';
const index = 'src/labs/reference-index.json';
const get = (url) =>
  execFileSync('curl', ['-fsSL', '--max-time', '45', url], {
    maxBuffer: 8000000,
  });
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const names = [
  'heart-female',
  'heart-male',
  'kidney-female-left',
  'kidney-male-left',
];
async function ingest(name, s) {
  const path = '/digital-objects/ref-organ/' + name + '/v1.3/raw/';
  const metadata = base + release + path;
  const manifest = get(metadata + 'raw.manifest.csv')
    .toString()
    .trim()
    .split(/\r?\n/)
    .slice(1);
  const rows = manifest.map((row) => row.split(','));
  function read(row) {
    const [filename, length, digest, location] = row;
    const data = get(
      (location === 's3' ? base + archive + path : metadata) + filename,
    );
    assert.equal(data.length, +length);
    assert.equal(hash(data), digest);
    return data;
  }
  const glb = read(rows[0]);
  const check = read(rows.find((r) => r[0] === 'metadata.yaml')).toString();
  assert.match(check, /CC BY 4\.0/);
  const doi = check.match(/^doi: (https:\/\/doi.org\/[^\s]+)/m)[1];
  const crosswalk = read(rows.find((r) => r[0] === 'crosswalk.csv'))
    .toString()
    .trim()
    .split(/\r?\n/)
    .slice(1);
  const map = new Map(
    crosswalk.map((line) => {
      const [node, term, label] = line.split(',');
      return [node, { term, label }];
    }),
  );
  const { scene } = await new GLTFLoader().parseAsync(
    glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength),
    '',
  );
  scene.updateMatrixWorld(true);
  const parts = [],
    skipped = [],
    payload = [];
  scene.traverse((node) => {
    if (!node.isMesh) return;
    const id = node.name,
      entry = map.get(id);
    assert.ok(entry, 'Unmapped ' + id);
    // Metadata explicitly describes removing papillae, while these nodes remain. Withhold until reconciled.
    if (entry.term === 'UBERON:0001228') {
      skipped.push(id);
      return;
    }
    const { attributes, index } = node.geometry;
    const pos = attributes.position,
      n = pos.count,
      m = index.count;
    assert.ok(n < 65536 && m % 3 === 0 && node.matrixWorld.determinant() > 0);
    const raw = Buffer.alloc(8 * n + 2 * m),
      point = new Vector3();
    for (let i = 0; i < n; i++) {
      point.fromBufferAttribute(pos, i).applyMatrix4(node.matrixWorld);
      const coordinates = [1 + point.x, 1 - point.z, point.y + 0.1];
      coordinates.forEach((v, j) => {
        assert.ok(Number.isFinite(v));
        raw.writeUInt16LE(Math.round(30000 * v), 6 * i + 2 * j);
      });
    }
    for (let j = 0; j < m; j++) raw.writeUInt16LE(index.getX(j), 8 * n + 2 * j);
    payload.push(raw);
    parts.push({
      id,
      key: 'hra:' + name + ':v1.3:' + id,
      term: entry.term,
      name: entry.label,
      n,
      m,
      i: parts.length,
      s,
      palette: [node.material.color.getHexString()],
    });
  });
  const file = 'hra-' + name + '.bin';
  writeFileSync(
    'public/data/' + file,
    gzipSync(Buffer.concat(payload), { level: 9 }),
  );
  return {
    s,
    name,
    doi,
    file,
    source: base + archive + path + rows[0][0],
    metadata,
    sha256: hash(glb),
    skipped,
    parts,
  };
}
if (process.argv.includes('--fetch')) {
  const inventory = [];
  for (const name of names)
    inventory.push(await ingest(name, 14 + inventory.length));
  writeFileSync(index, JSON.stringify(inventory, null, 2) + '\n');
}
const inventory = JSON.parse(readFileSync(index));
assert.deepEqual(
  inventory.map((x) => x.name),
  names,
);
for (const [i, organ] of inventory.entries()) {
  const payload = gunzipSync(readFileSync('public/data/' + organ.file));
  let offset = 0;
  for (const [k, item] of organ.parts.entries()) {
    assert.equal(item.i, k);
    assert.equal(item.s, i + 14);
    assert.notEqual(item.term, 'UBERON:0001228');
    assert.match(item.term, /^(UBERON|FMA):\d+$/);
    assert.ok(item.name && item.n > 0 && item.m > 0 && item.m % 3 === 0);
    offset += 8 * item.n;
    for (let t = 0; t < item.m; t++, offset += 2)
      assert.ok(payload.readUInt16LE(offset) < item.n);
  }
  assert.equal(payload.length, offset);
  console.log(
    organ.name,
    organ.parts.length,
    'included surfaces,',
    organ.skipped.length,
    'withheld',
  );
}
