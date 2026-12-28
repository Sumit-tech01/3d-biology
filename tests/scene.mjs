import { initial, clipping, resolveScene } from '../src/studio/scene.ts';
import assert from 'node:assert/strict';
const mid = { x: 1, y: 2, z: 3 },
  extent = { x: 4, y: 6, z: 8 };
for (const [plane, axis] of [
  ['Sagittal', 0],
  ['Axial', 1],
  ['Coronal', 2],
  ['Oblique', -1],
]) {
  const d = { ...initial, plane, offset: 50 },
    c = clipping(d, mid, extent);
  if (axis !== -1) {
    assert.equal(c[axis], 1);
    assert.equal(c[3], -[2, 3.5, 5][axis]);
  }
  assert.ok(Math.abs(Math.hypot(...c.slice(0, 3)) - 1) < 1e-9);
  assert.deepEqual(
    clipping({ ...d, flip: true }, mid, extent),
    c.map((x) => -x),
  );
}
const scene = {
  version: 1,
  title: 'test',
  note: '',
  system: 'muscle',
  layers: [],
  only: false,
  part: null,
  labels: true,
  sex: 'Male',
  camera: [1, 0, 0, 0, 0],
  display: initial,
};
assert.equal(resolveScene(scene, [[]]).system, 0);
for (const invalid of [
  { version: 7 },
  { camera: [] },
  { layers: ['cell'] },
  { layers: ['muscle'] },
  { only: true },
  { part: 'missing' },
  { display: { ...initial, opacity: -1 } },
])
  assert.throws(() => resolveScene({ ...scene, ...invalid }, [[]]));
console.log('Plane math and notebook validation passed');
const { marks, alphas, ghost, perspective, ...v1 } = initial;
assert.deepEqual(
  resolveScene({ ...scene, display: v1 }, [[]]).scene.display,
  initial,
);
for (const delta of [
  { alphas: { 2: 0 } },
  { alphas: { 14: 1 } },
  { marks: ['missing'] },
  { perspective: 1 },
]) {
  assert.throws(() =>
    resolveScene({ ...scene, display: { ...initial, ...delta } }, [[]]),
  );
}
