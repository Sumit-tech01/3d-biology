const source =
  'https://github.com/scikit-image/scikit-image/blob/v0.24.0/skimage/data/_fetchers.py';
export const specimens = {
  renal: {
    name: 'Mouse kidney',
    author: 'Genevieve Buckley · 2018',
    rights: 'CC0',
    source,
    planes: 16,
    spacing: 1.24,
    step: 1.25,
    bytes: 512 * 512 * 6,
    description:
      'Confocal fluorescence · Nikon C1. Prepared mouse tissue. Each plane records three emission bands. Colors map to wavelengths. No stain assignment is supplied for individual structures.',
  },
  division: {
    name: 'Human cells in mitosis',
    author: 'David Root · Moffat et al., 2006',
    rights: 'CC0',
    source,
    planes: 1,
    spacing: null,
    step: null,
    bytes: 512 * 512,
    description:
      'Single grayscale field from a study of human cells. Brightness alone cannot establish the phase of division. Pixel size and objective magnification are unavailable here.',
  },
} as const;
export type Slide = keyof typeof specimens;
export function planeFile(id: Slide, z: number) {
  if (!Number.isInteger(z) || z < 1 || z > specimens[id].planes)
    throw Error('Plane outside stack');
  return id === 'renal'
    ? 'renal-' + String(z).padStart(2, '0') + '.bin'
    : 'division.bin';
}
export function composite(
  data: Uint16Array | Uint8Array,
  enabled: boolean[],
  gain: number,
) {
  const rgb = new Uint8ClampedArray(512 * 512 * 4);
  const n = 512 * 512;
  const mono = data instanceof Uint8Array;
  if (data.length !== (mono ? n : 3 * n))
    throw Error('Invalid plane dimensions');
  const scale = mono ? gain : (gain * 255) / 4095;
  for (let i = 0; i < n; i++) {
    const j = 4 * i;
    for (let ch = 0; ch < 3; ch++)
      rgb[j + ch] = mono
        ? scale * data[i]
        : enabled[ch]
          ? scale * data[i + (2 - ch) * n]
          : 0;
    rgb[j + 3] = 255;
  }
  return rgb;
}
