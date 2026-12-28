# Anatomia 2.0 · Project Infinity

[See the interactive features, routes, before-and-after screenshots and test evidence](docs/INFINITY.md).

An interactive 3D human anatomy atlas built with React, Three.js and Vite. Models and reference excerpts are served locally. YouTube and external readings require an internet connection. The portfolio credit links to [Sumit Jagtap](https://sumitjagtap.dev).

## Run locally

Use Node 22.18 or newer and npm. Development was tested with Node 24.

```sh
npm ci
npm run dev
```

Use `npm run build` to generate the static site in `dist/`. Host the complete directory over HTTPS or localhost for Web Crypto. Serve the binary assets as ordinary files. They contain compressed payloads that the client decodes with DecompressionStream. The viewer uses WebGL 2 when available and has a software rendering path for browsers without it.

## Test

`npm test` checks all mesh buffers, lookup references and label targets, builds the site and runs the browser workflow against a temporary Vite preview. It uses system Chromium at /usr/bin/chromium, the executable specified by CHROMIUM_PATH, or Playwright's Chromium. If necessary install the latter with `npx playwright install chromium`. The tests do not play third-party videos.

## Study

- Drag to rotate, press Shift and drag to pan, and scroll or pinch to zoom. The arrow keys and + and − work when the model has focus. Home resets the view.
- Choose a system to view it alone. Use the eye on a second system for a combined view. Covering layers may become translucent. Annotations are shown in the front view of a single system.
- Open a label or click a surface for its guide. Choose Isolate structure to inspect the geometry separately. The Structures tab includes hidden tissues. Press / to search across systems.
- Saved items stay in local storage in this browser. The quizzes draw five questions at a time.

## Scope and sources

The atlas includes 3,172 indexed meshes across 14 views, including left and right counterparts, subdivisions and repeated organelles. Another 35 combined views reuse those meshes. These numbers are not counts of unique organs. The atlas is selective and not clinically validated.

Shared body geometry comes from Z-Anatomy. Female mode shares the base proportions, filters selected male-specific labels and offers distinct Human Reference Atlas models for the uterus, uterine tubes and ovaries. It is not a complete independently scanned female body. The cell is a schematic cutaway, not a catalog of cell types. Some small features are simplified, displaced or hidden for teaching. Nearby links are estimated from mesh proximity within a system and do not imply a physiological connection.

See [credits and licenses](public/credits.txt) before reusing or distributing any data. Some upstream assets have noncommercial restrictions. The Sources tab links to readings and individual Wikipedia references when available. Atlas entries can refer to a broader structure and may contain translation or extraction errors. Short notes and system context supplement missing entries. This is a study aid and is not for medical decisions.

## Data layout

- `public/data/index.json` groups structures by view. Each row holds the upstream identifier, vertex count, index count, hex palette, region and neighboring row indices. Bookmarks use the system slug, record kind and original name. Old bookmarks migrate against the v1 index.
- Each gzip-compressed numbered binary file stores meshes sequentially in index order. For each mesh, read three little-endian unsigned 16-bit coordinates per vertex, a byte per vertex for the palette index, a byte for ambient occlusion and a little-endian unsigned 16-bit triangle index stream. See `src/models.js` for axis conversion and scale. Files with an s suffix are smaller overview meshes with separate counts. Isolation uses the more detailed geometry.
- Files with an a prefix hold compressed JSON descriptions, original links and related terms. The assembly lists in `src/assemblies.json` reference mesh indices. Landmark definitions, curated explanations and system guides live in `src/labels.js`, `src/notes.js` and `src/lessons.js`.

## Dissection studio

Open the scissors in the dock for six camera presets, resolution, lighting, opacity and sections. Select an individual mesh to hide it. Restore hidden parts from the same panel. Open edges are surface clips. Internal tissue is unknown. Use Notebook to save, export or delete up to 20 scenes with short notes on this device. Keep patient information out.

## Learning labs

- Compare independent female and male heart and left kidney references in Biology Labs. Open Molecular Lab for 4HHB, 1BNA or 1EHZ. Use Radiology Lab to inspect the 2009a T1 population template. Each of these datasets loads on demand.
- In search, try “Isolate the left kidney” followed by “Show vessels”. Use “Compare heart and brain” to open two independently framed models.

- Open Regions to browse a body area. Sources shows the local reference, license limits and review state. View coverage separates assemblies from mesh records.
- In Labs, choose BioScale to link a human kidney to a separate mouse tissue example and a generic cell diagram. Choose Microscope for the mouse kidney stack and a human cell field. Zoom and drag, or use the arrow keys with the field focused. Adjust optical plane, wavelengths and display gain.
- In Dental, choose a two-digit FDI number. The existing surface model opens in the 3D workspace. Choose Study guide or Open tooth guide for the corresponding atlas entry.

[Desktop](docs/infinity/after/explorer.png) · [Tablet](docs/infinity/after/tablet.png) · [Mobile](docs/infinity/after/mobile.png) · [Section](docs/infinity/after/section.png) · [Microscope](docs/infinity/after/microscope.png) · [Dental](docs/infinity/after/dental.png)

See the [audit](docs/REPOSITORY_AUDIT.md), [scientific coverage](docs/ANATOMY_COVERAGE.md), [record inventory](docs/atlas-inventory.csv), [verification](docs/TEST_REPORT.md) and [roadmap](docs/ROADMAP.md).

## Local preview edition

Run `npm run standalone` to embed all data, viewer code, typography and credits in Anatomia-Workspace.html. Run `npm run test:offline` to rebuild and exercise this edition with no secondary network resources. The HTML is about 87 MiB. Prefer serving the ordinary site for incremental downloads and lower memory use. Storage availability for downloaded files varies by browser. External video, articles and portfolio links still require network access.
