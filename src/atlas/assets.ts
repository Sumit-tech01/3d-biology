declare global {
  var anatomiaFiles: Record<string, string> | undefined;
}
import manifest from './manifest.json';
const files: Record<
  string,
  { digest: string; bytes: number; expanded: number }
> = manifest.files;
export async function checkedAsset(path: string, base: string) {
  if (!Object.hasOwn(files, path)) throw Error('Unknown asset');
  const spec = files[path];
  let data: ArrayBuffer;
  if (import.meta.env.MODE === 'standalone' && globalThis.anatomiaFiles) {
    const bytes = atob(globalThis.anatomiaFiles[path]);
    const buffer = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) buffer[i] = bytes.charCodeAt(i);
    data = buffer.buffer;
  } else {
    const response = await fetch(base + 'data/' + path, { cache: 'no-cache' });
    if (!response.ok) throw Error('Unavailable asset');
    data = await response.arrayBuffer();
  }
  if (data.byteLength !== spec.bytes) throw Error('Invalid asset length');
  if (!globalThis.crypto?.subtle)
    throw Error('Asset verification requires HTTPS or localhost');
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
  if (
    Array.from(bytes, (n) => n.toString(16).padStart(2, '0')).join('') !==
    spec.digest
  )
    throw Error('Asset verification failed');
  return new Response(data);
}
