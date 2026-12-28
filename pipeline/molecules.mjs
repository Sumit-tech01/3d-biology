import { molecules } from '../src/labs/molecules.ts';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { gzipSync, gunzipSync } from 'node:zlib';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
// Only allow the exact, checksum-pinned public coordinate snapshots.
for (const m of molecules) {
  const path = 'public/data/' + m.id + '.bin';
  const update = process.argv.includes('--fetch');
  const binary = update
    ? execFileSync('curl', ['-fsSL', '--max-time', '30', m.source])
    : readFileSync(path);
  const source = m.format === 'pdb' && !update ? gunzipSync(binary) : binary;
  assert.equal(createHash('sha256').update(source).digest('hex'), m.digest);
  const raw = m.format === 'pdb' ? source : gunzipSync(source);
  const body = raw.toString('ascii');
  assert.ok(body.split('\n')[0].includes(m.id));
  const atoms = body.split('\n').filter((x) => /^ATOM\s/.test(x));
  assert.ok(atoms.length > 400);
  if (m.format === 'cif') {
    assert.ok(
      body.includes('_atom_site.Cartn_x') &&
        body.includes('_atom_site.Cartn_y') &&
        body.includes('_atom_site.Cartn_z'),
    );
    assert.ok(body.includes('_atom_site.auth_asym_id'));
  }
  assert.deepEqual(
    [
      ...new Set(
        atoms.map((x) =>
          m.format === 'pdb' ? x[21] : x.trim().split(/\s+/).at(-3),
        ),
      ),
    ].sort(),
    m.chains,
  );
  if (update)
    writeFileSync(
      path,
      m.format === 'pdb' ? gzipSync(source, { level: 9 }) : source,
    );
  console.log(m.id, m.format, atoms.length, 'ATOM records checked');
}
