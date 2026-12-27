import * as T from 'three';
import assemblies from './assemblies.json';
const cache = new Map();
async function read(path) {
  const res = await fetch(import.meta.env.BASE_URL + 'data/' + path);
  if (!res.ok) throw Error('Unavailable asset ' + path);
  return res;
}
export async function inflate(path) {
  const stream = (await read(path)).body.pipeThrough(
    new DecompressionStream('gzip'),
  );
  return new Response(stream);
}
export const index = read('index.json')
  .then((r) => r.json())
  .then((groups) =>
    groups.map((rows, s) =>
      rows.map(([id, n, m, palette, region, nearby], i) => ({
        id,
        n,
        m,
        palette,
        region,
        nearby,
        i,
        s,
        key: s + ':' + i,
        name: id
          .replace(/\.(l|r)$/, '')
          .trim()
          .replace(/^\((.*)\)$/, '$1')
          .replaceAll('*', '')
          .replace(/\s+\d+$/g, s === 11 ? '' : '$&'),
        side: id.endsWith('.r') ? 'Right' : id.endsWith('.l') ? 'Left' : '',
      })),
    ),
  )
  .then((groups) => {
    for (const [s, name, members] of assemblies)
      groups[s].push({
        s,
        name,
        id: name,
        key: s + ':' + groups[s].length,
        members,
      });
    return groups;
  });
async function decode(s, low) {
  const path = s + (low ? 's' : '');
  const [buf, counts, groups] = await Promise.all([
    inflate(path + '.bin').then((r) => r.arrayBuffer()),
    low ? read(path + '.json').then((r) => r.json()) : null,
    index,
  ]);
  let offset = 0;
  const result = groups[s]
    .filter((item) => !item.members)
    .map((item) => {
      let [n, m] = counts?.[item.i] || [item.n, item.m];
      const pos = new Uint16Array(buf, offset, 3 * n);
      const material = new Uint8Array(buf, offset + 6 * n, n);
      const ao = new Uint8Array(buf, offset + 7 * n, n);
      const faces = new Uint16Array(buf, offset + 8 * n, m);
      offset += 8 * n + 2 * m;
      return { item, pos, material, ao, faces, n, m };
    });
  if (offset !== buf.byteLength) throw Error('Incomplete 3D data');
  return result;
}
export function dataFor(s, low = false) {
  let key = s + (low ? 's' : '');
  if (!cache.has(key))
    cache.set(
      key,
      decode(s, low).catch((e) => {
        cache.delete(key);
        throw e;
      }),
    );
  return cache.get(key);
}
const mask =
  /fascia|sheath|Palmar aponeurosis|Pubic hairs|^Pleura$|omentum|mesocolon|segment of liver|^Bursa| bursa|^Transversalis|^Investing/i;
const male =
  /Urogenital region|penis|scrot|spermatic|testic|prostat|cremaster|^Urethra$|deferens|seminal|bulbospongiosus|ischiocavernosus/i;
export function shared(item) {
  return !male.test(item.id);
}
export function assemble(parts, female, only) {
  const visible = parts.filter(({ item }) =>
    only
      ? only.members
        ? only.members.includes(item.i)
        : item.key === only.key
      : !mask.test(item.id) && (!female || shared(item)),
  );
  let count = 0,
    total = 0;
  for (let a of visible) {
    count += a.n;
    total += a.m;
  }
  const xyz = new Float32Array(count * 3),
    tint = new Uint8Array(count * 4),
    ids = new Uint16Array(count),
    faces = new Uint32Array(total);
  let p = 0,
    t = 0;
  const ranges = [];
  for (let { item, pos, material, ao, faces: indices, n, m } of visible) {
    const palette = item.palette.map((v) => parseInt(v, 16));
    for (let i = 0; i < n; i++) {
      let x = pos[3 * i] / 30000 - 1,
        y = pos[3 * i + 2] / 30000 - 0.1,
        z = 1 - pos[3 * i + 1] / 30000;
      if (item.s === 13 && y < 0.9 && y > 0.69 && Math.abs(x) < 0.105) {
        // Smooth the pelvic surface in the regional map.
        const limit = 0.053 + Math.min(0.04, Math.abs(x) * 0.38);
        z = Math.min(z, limit);
      }
      if (female && item.s !== 12) {
        x *=
          1 +
          0.12 * Math.exp(-(((y - 0.855) / 0.16) ** 2)) -
          0.12 * Math.exp(-(((y - 1.32) / 0.26) ** 2));
        z *= 1 - 0.085 * Math.exp(-(((y - 1.2) / 0.3) ** 2));
      }
      xyz[p * 3] = x;
      xyz[p * 3 + 1] = y;
      xyz[p * 3 + 2] = z;
      let color = palette[material[i]] ?? palette[0];
      if (item.s === 13)
        color = [0x79b9d7, 0x6aa8ca, 0x97cde1, 0x5695b2][item.i % 4];
      tint[p * 4] = color >> 16;
      tint[p * 4 + 1] = color >> 8;
      tint[p * 4 + 2] = color;
      tint[p * 4 + 3] = ao[i];
      ids[p] = item.s * 1000 + item.i + 1;
      p++;
    }
    for (let i = 0; i < m; i++) faces[t++] = indices[i] + p - n;
    ranges.push({ end: t, item });
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(xyz, 3));
  geo.setAttribute('pigment', new T.BufferAttribute(tint, 4, true));
  geo.setAttribute('part', new T.BufferAttribute(ids, 1));
  geo.setIndex(new T.BufferAttribute(faces, 1));
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  return { geo, ranges };
}
export function surface(only, context) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: context,
    depthWrite: !context,
    uniforms: {
      selected: { value: -1 },
      context: { value: context },
      isolated: { value: !!only },
    },
    vertexShader: `
 attribute vec4 pigment;
 attribute float part;
 varying vec3 N;
 varying vec3 P;
 varying vec4 col;
 varying float code;
 void main(){
  N=normalMatrix*normal;P=position;col=pigment;code=part;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }
 `,
    fragmentShader: `
 varying vec3 N; varying vec3 P; varying vec4 col; varying float code;
 uniform float selected;
 uniform bool context;
 uniform bool isolated;
 void main(){
  if(!isolated && (abs(code-135.5)<.6 || abs(code-235.5)<.6) && abs(P.x)<(.064+min(0.,P.y-1.07)*.15) && P.z>.032)discard;
  vec3 n=normalize(N);
  if(n.z<0.)n=-n;
  vec3 l=normalize(vec3(-.42,.7,.68));
  float light=dot(n,l);
  float rim=pow(1.-n.z,2.);
  float spec=pow(max(0.,dot(n,normalize(l+vec3(0.,0.,1.)))),25.);
  float ao=col.a*(isolated?.22:.51);
  vec3 base=col.rgb; if (base.g>.78 && code<2000.)base*=vec3(.87,.835,.85);
  if(code<1000. && base.g<.6){
   float u=P.x*1850.+P.z*350.+32.*sin(P.y*21.)*sign(P.x);
   if(P.y>1.21 && P.y<1.41 && abs(P.x)<.145)u=P.y*2100.+sin(P.x*18.)*44.;
   float lines=sin(u)*.045+sin(1.47*u+3.)*.036+sin(.34*u)*.056;
   base+=vec3(lines)*clamp(2./max(fwidth(u),.001),.27,1.);
  }
  vec3 rgb=base*(.74+.43*light+.045*n.z)+vec3(.19*spec+.08*rim);
  rgb*=vec3(1.-.87*ao,1.-ao,1.-ao);
  if(abs(code-selected)<.45)rgb=mix(rgb,vec3(.08,.47,1.)*(.75+.35*light),.87);
  if(context)gl_FragColor=vec4(vec3(.51,.64,.76)*(.87+.18*light),.052);
  else gl_FragColor=vec4(rgb,1.);
 }
 `,
  });
}
