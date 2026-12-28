// A deliberately narrow reader for the pinned uint8 template. No uploads or other NIfTI variants.
export const origin = [98, 134, 72];
export const dims = [197, 233, 189];
export const planes = [
  {
    name: 'Axial',
    x: 0,
    y: 1,
    z: 2,
    top: 'A',
    bottom: 'P',
    left: 'L',
    right: 'R',
  },
  {
    name: 'Coronal',
    x: 0,
    y: 2,
    z: 1,
    top: 'S',
    bottom: 'I',
    left: 'L',
    right: 'R',
  },
  {
    name: 'Sagittal',
    x: 1,
    y: 2,
    z: 0,
    top: 'S',
    bottom: 'I',
    left: 'P',
    right: 'A',
  },
];
export function voxels(buffer: ArrayBuffer) {
  const view = new DataView(buffer);
  const affine = [1, 0, 0, -98, 0, 1, 0, -134, 0, 0, 1, -72];
  if (
    view.getInt32(0, true) !== 348 ||
    view.getInt16(40, true) !== 3 ||
    dims.some(
      (d, k) =>
        view.getInt16(42 + k * 2, true) !== d ||
        view.getFloat32(80 + k * 4, true) !== 1,
    ) ||
    view.getInt16(70, true) !== 2 ||
    view.getInt16(72, true) !== 8 ||
    view.getFloat32(108, true) !== 352 ||
    view.getFloat32(112, true) !== 1 ||
    view.getFloat32(116, true) !== 0 ||
    view.getInt16(254, true) !== 2 ||
    affine.some((n, k) => view.getFloat32(280 + 4 * k, true) !== n) ||
    view.getUint32(344, true) !== 0x00312b6e ||
    buffer.byteLength !== 352 + dims[0] * dims[1] * dims[2]
  )
    throw Error('Unsupported image');
  return new Uint8Array(buffer, 352);
}
export function slice(
  data: Uint8Array,
  plane: (typeof planes)[number],
  index: number,
  width: number,
  level: number,
  reverse: boolean,
) {
  const { x, y, z } = plane,
    w = dims[x],
    h = dims[y],
    step = [1, dims[0], dims[0] * dims[1]];
  if (!Number.isInteger(index) || index < 0 || index >= dims[z] || width < 1)
    throw Error('Invalid section');
  const out = new Uint8ClampedArray(w * h * 4);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const value =
        data[
          index * step[z] +
            (h - 1 - j) * step[y] +
            (reverse ? w - 1 - i : i) * step[x]
        ];
      const a = (j * w + i) * 4;
      out[a] = out[a + 1] = out[a + 2] = 255 * ((value - level) / width + 0.5);
      out[a + 3] = 255;
    }
  return out;
}
