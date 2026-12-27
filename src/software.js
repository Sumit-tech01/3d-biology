import { Matrix4, Vector3 } from 'three';

// Orthographic triangle rasterizer for browsers without a WebGL 2 context.
// Reuse the same camera, mesh buffers and picking code as the hardware renderer.
export function software(canvas) {
  const ctx = canvas.getContext('2d');
  let image, depth, w, h;
  const pos = new Vector3(),
    normal = new Vector3(),
    m = new Matrix4();
  function setSize(width, height) {
    w = canvas.width = Math.ceil(width * 1.5);
    h = canvas.height = Math.ceil(height * 1.5);
    if (!w || !h) return;
    image = ctx.createImageData(w, h);
    depth = new Float32Array(w * h);
  }
  function paint(mesh, camera) {
    const { geometry: g, material } = mesh;
    const attr = g.attributes;
    const state = material.uniforms;
    const tint = attr.pigment?.array;
    const ghost = state?.context.value;
    const count = attr.position.count;
    const v = new Float32Array(count * 6);
    m.multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    ).multiply(mesh.matrixWorld);
    for (let i = 0; i < count; i++) {
      pos.fromBufferAttribute(attr.position, i);
      const part = attr.part?.array[i];
      const j = i * 6;
      if (
        !state?.isolated.value &&
        [135, 136, 235, 236].includes(part) &&
        Math.abs(pos.x) < 0.064 + Math.min(0, pos.y - 1.07) * 0.15 &&
        pos.z > 0.032
      ) {
        v[j] = NaN;
        continue;
      }
      pos.applyMatrix4(m);
      v[j] = ((1 + pos.x) * w) / 2;
      v[j + 1] = ((1 - pos.y) * h) / 2;
      v[j + 2] = pos.z;
      normal
        .fromBufferAttribute(attr.normal, i)
        .transformDirection(mesh.matrixWorld);
      if (normal.z < 0) normal.negate();
      const { x, y, z } = normal;
      const ao = tint
        ? (tint[4 * i + 3] / 255) * (state.isolated.value ? 0.22 : 0.51)
        : 0;
      const light =
        (0.74 + 0.42 * (-0.4 * x + 0.65 * y + 0.63 * z) + 0.045 * z) * (1 - ao);
      const spec =
        42 * Math.pow(Math.max(0, -0.22 * x + 0.36 * y + 0.905 * z), 25);
      const rgb = !tint
        ? material.color
            .clone()
            .convertLinearToSRGB()
            .toArray()
            .map((c) => 255 * c)
        : part === state.selected.value
          ? [46, 135, 255]
          : ghost
            ? [138, 170, 196]
            : null;
      for (let c = 0; c < 3; c++) {
        const base = rgb
          ? rgb[c]
          : tint[4 * i + c] * (part < 2000 && tint[4 * i + 1] > 200 ? 0.85 : 1);
        v[j + 3 + c] = base * light + spec;
      }
    }
    const indices = g.index.array,
      pix = image.data;
    for (let f = 0; f < indices.length; f += 3) {
      const a = indices[f] * 6,
        b = indices[f + 1] * 6,
        c = indices[f + 2] * 6;
      const ax = v[a],
        ay = v[a + 1],
        bx = v[b],
        by = v[b + 1],
        cx = v[c],
        cy = v[c + 1];
      const det = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
      if (!det) continue;
      const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx))),
        x1 = Math.min(w - 1, Math.max(ax, bx, cx));
      const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy))),
        y1 = Math.min(h - 1, Math.max(ay, by, cy));
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const u = ((x - ax) * (cy - ay) - (y - ay) * (cx - ax)) / det;
          const t = ((y - ay) * (bx - ax) - (x - ax) * (by - ay)) / det;
          const r = 1 - u - t;
          if (r < 0 || u < 0 || t < 0) continue;
          const k = y * w + x,
            z = r * v[a + 2] + u * v[b + 2] + t * v[c + 2];
          if (z >= depth[k] || (ghost && pix[k * 4 + 3] === 255)) continue;
          depth[k] = z;
          for (let channel = 0; channel < 3; channel++)
            pix[k * 4 + channel] =
              r * v[a + 3 + channel] +
              u * v[b + 3 + channel] +
              t * v[c + 3 + channel];
          pix[k * 4 + 3] = ghost ? 58 : 255;
        }
    }
  }
  return {
    setSize,
    setPixelRatio() {},
    dispose() {},
    render(world, camera) {
      if (!w || !h) return;
      camera.updateMatrixWorld();
      world.updateMatrixWorld();
      image.data.fill(0);
      depth.fill(Infinity);
      const objects = world.children[0].children;
      for (const mesh of objects)
        if (!mesh.material.transparent) paint(mesh, camera);
      for (const mesh of objects)
        if (mesh.material.transparent) paint(mesh, camera);
      ctx.putImageData(image, 0, 0);
    },
  };
}
