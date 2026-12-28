import { readFileSync, existsSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { systems } from '../src/lessons.js';
const home = readFileSync('dist/index.html', 'utf8');
assert.match(home, /Content-Security-Policy/);
const links = Array.from(home.matchAll(/(?:href|src)="([^"]+)"/g), (m) => m[1]);
for (const path of links) assert.ok(existsSync('dist/' + path), path);
for (const f of readdirSync('dist/assets').filter((f) => f.endsWith('.css'))) {
  for (const [, path] of readFileSync('dist/assets/' + f, 'utf8').matchAll(
    /url\(["']?([^"')]+)["']?\)/g,
  )) {
    if (!path.startsWith('data:'))
      assert.ok(
        existsSync(
          path.startsWith('/') ? 'dist' + path : 'dist/assets/' + path,
        ),
        path,
      );
  }
}
const manifest = JSON.parse(readFileSync('src/atlas/manifest.json'));
for (const path of Object.keys(manifest.files))
  assert.ok(existsSync('dist/data/' + path), path);
assert.ok(existsSync('dist/credits.txt'));
for (const system of systems) {
  assert.match(
    system.source,
    /^https:\/\/openstax\.org\/books\/anatomy-and-physiology-2e\/pages\/[a-z0-9-]+$/,
  );
  if (system.id) assert.match(system.id, /^[a-z0-9_-]{11}$/i);
}
console.log('Local built asset links, source URL forms and video IDs checked');
