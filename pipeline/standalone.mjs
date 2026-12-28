import { release, restrictCallbacks } from './release.mjs';
// Build a local, single-file edition from the same sources as the hosted application.
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const read = (path) => readFileSync('public/' + path);
const data = Object.fromEntries(
  readdirSync('public/data').map((name) => [
    name,
    read('data/' + name).toString('base64'),
  ]),
);
const output = process.argv[2] || 'Anatomia-Workspace.html';
const built = await build({
  configFile: false,
  define: release(),
  mode: 'standalone',
  base: './',
  plugins: [restrictCallbacks(), react()],
  build: {
    write: false,
    cssCodeSplit: false,
    assetsInlineLimit: 500000,
    copyPublicDir: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
});
const chunks = built.output.filter((x) => x.type === 'chunk');
if (chunks.length !== 1) throw Error('Expected one entry chunk');
const css = built.output
  .find((x) => x.fileName.endsWith('.css'))
  .source.replace(
    /(?:\.\.\/|\.\/|\/)(systems|muscle)\.webp/g,
    (_, name) =>
      'data:image/webp;base64,' + read(name + '.webp').toString('base64'),
  );
const icon = 'data:image/svg+xml;base64,' + read('mark.svg').toString('base64');
const script = (
  'globalThis.anatomiaFiles=' +
  JSON.stringify(data) +
  ';\n' +
  'globalThis.anatomiaCredits=URL.createObjectURL(new Blob([' +
  JSON.stringify(read('credits.txt').toString()) +
  '],{type:"text/plain;charset=utf-8"}));\n' +
  chunks[0].code.replaceAll('./mark.svg', icon)
).replace(/<\/script/gi, '<\\/script');
const sha = createHash('sha256').update(script).digest('base64');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"/>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${sha}'; base-uri 'none'; object-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src data:; frame-src https://www.youtube-nocookie.com"/>
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Anatomia ∞ · Local study edition</title><link rel="icon" href="${icon}"><style>${css}</style></head>
<body style="margin:0"><div id="root"></div><script type="module">${script}</script></body></html>`;
writeFileSync(output, html);
console.log(output, Buffer.byteLength(html), 'bytes');
