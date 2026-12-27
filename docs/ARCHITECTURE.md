# Scientific workspace

React owns selection, panels, learning links and persistence. Three.js owns camera, buffers and rendering. Keep the existing Vite application, static-first delivery and relative data URLs. Type new contracts with TypeScript and validate external shapes with Zod. Keep ordinal addressing internal to rendering. One catalog can describe several representations of a single concept without asserting clinical equivalence.

Use distinct viewers where modalities have different coordinate frames, units or calibration. Store small bookmarks and scenes locally. Consider IndexedDB for larger histories, workers after profiling, and a separately authorized backend for authenticated review. The browser needs neither an API key nor an account.

## Catalog v1

src/atlas/catalog.ts validates rows, articles, membership and nearby references. Stable keys encode system slug, representation kind and original name. Preserve v1 names, order and assembly prefixes until legacy imports have a separate map. Render ordinals are bounded by the shader encoding. pipeline/manifest.mjs records sizes and SHA-256. Only regenerate with --write after reviewing rights and validation. Browser integrity checks precede decoding. A cache of eight model promises releases failed requests.

## Scene contract v1

The local notebook stores slugs, structure keys, normalized camera state and display settings. There is a 20-scene cap and a 1,500-character note limit. Unknown versions cannot be applied. Draw ranges and picking use one visibility mask. Each section plane uses signed model-space distances. WebGL tests fragments and the software renderer interpolates distance under orthographic projection. The raycaster tests the same plane.
