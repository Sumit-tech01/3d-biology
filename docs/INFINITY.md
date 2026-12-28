# Anatomia 2.0 · Project Infinity

Created by [Sumit Jagtap](https://sumitjagtap.dev). This is a study application. Scientific and clinical review is pending.

## A visual tour

These are Chromium captures from the local production builds. The baseline was branch `anatomia-workspace` at `0e3c2c1`. The live Vercel site could not be inspected from the build network. The baseline opened directly in the atlas and had no two-view comparison page.

| Task | Before | After |
| --- | --- | --- |
| Open the app | [Default atlas](infinity/before/desktop.png) | [Discovery home](infinity/after/home.png) |
| Explore | [Desktop](infinity/before/desktop.png) | [Explorer](infinity/after/explorer.png) and [six systems together](infinity/after/whole-body.png) |
| Cut a model | [Section](infinity/before/section.png) | [Sagittal cut](infinity/after/dissection.png) and [oblique controls](infinity/after/section.png) |
| Compare structures | No split view | [Linked cameras](infinity/after/comparison.png) |
| Study a cell | [Generic cutaway](infinity/before/cell.png) | [Organelle lab](infinity/after/cell.png) |
| Practice | [Text quiz](infinity/before/assessment.png) | [Unlabelled 3D spotter](infinity/after/assessment.png) |
| Review evidence | [Inventory](infinity/before/coverage.png) | [Filterable coverage](infinity/after/coverage.png) |
| Use a phone | [Mobile atlas](infinity/before/mobile.png) | [Home](infinity/after/mobile.png), [explorer](infinity/after/mobile-explorer.png) and [practice](infinity/after/mobile-practice.png) |
| Use a tablet | [Atlas](infinity/before/tablet.png) | [Home](infinity/after/tablet.png) |

## What to try

- At `/`, rotate the muscle model and choose a label. Pick Whole body in `/explorer`. Cardiovascular, skeletal, respiratory, digestive, urinary and body-region surfaces share an atlas coordinate frame. This is a six-view preset. Automatic contextual layers can be overridden in Layers.
- Expand a system, assembly or region. Select labels, use Multi-select and choose Hide selection. Restore via Layers or Undo. Resize a panel by dragging its edge or pressing arrow keys on the separator. Use the projection button with WebGL 2. Software rendering uses orthographic projection.
- In `/dissection`, choose a section plane, drag its position and reverse the cut. These are unclamped open mesh cuts without invented cross-sectional colors or tissue caps. Save a named scene with a note. Open a saved scene from `/workspace`.
- In `/compare`, choose two supported structures, systems or notebook entries. Spin one, unlink, then swap. The views fit independently and cannot be used for calibrated measurements.
- `/labs` connects `/labs/cell`, `/labs/bioscale`, `/labs/histology`, `/labs/dental` and `/labs/physiology`. The [physiology exercises](infinity/after/physiology.png) calculate cardiac output, alveolar ventilation and filtered volume under fixed assumptions. Sliders are illustrative.
- `/university` offers four self-study lessons. `/assessments` contains 17 model prompts across three topics. Practice five at a time, set a timer or reveal a flashcard. Return to the same browser to resume. Missed questions reappear after ten minutes. Success increases intervals through 1, 3, 7, 14 and 30 days. The original system quizzes remain available in Explorer.
- `/workspace` holds local scenes, recently viewed structures, bookmarks, notes, practice results and collections. Browser storage is origin-specific. Clearing it removes local progress. Never enter patient information.
- `/coverage` reports 3,172 mesh records and 35 assemblies that reuse those surfaces. The 2,683 linked records may have broad entries. These totals cannot establish unique entity counts or clinical completeness. `/sources` links rights, provenance and the build identifier.

## Reproduction

Run `npm ci` and `npm test` with Node 24 and Chromium. Set `CAPTURES` to a fresh output folder to record screenshots. Tests use a local Vite preview, Playwright with headless Chromium and SwiftShader, 1440 × 900 desktop, tablet and 390 × 844 mobile emulation. The software renderer test disables WebGL. The accessibility tests run selected axe WCAG 2.0 and 2.1 A/AA rules. They cannot certify accessibility or clinical accuracy.

The Release A sample from the original atlas first label measured 1,039 ms, 2,241,965 resource bytes and 18.5 MB of reported JS heap. The redesigned explorer used 1,215 ms, 2,254,178 bytes and 28.6 MB in the same lab test. The new homepage used 1,134 ms, 2,203,884 bytes and 26.4 MB. These are individual runs on the build host, subject to variance. No microscope planes loaded on entry. No MacBook, real mobile GPU or public-network performance was measured.

The model tests read canvas pixels before and after each operation. They verify alpha changes, hidden and restored geometry, plane reversal, the second camera responding to movement and an unlabelled model in each question. Notebook regression uses a 16 × 16 RGBA grid with a 0.004 normalized tolerance. The software sagittal test measured 34,931 visible pixels before clipping and 17,467 afterwards.

## Boundaries

The inventory keeps original attribution and restrictions, including noncommercial exceptions. Neither all legacy reuse rights nor the medical interpretations have been independently cleared. Shared anatomy has no synthetic female scaling. Independent female assets cover the uterus, tubes and ovaries only. There is no validated surgical simulation, clinical decision support, official degree mapping, diagnostic imaging workstation, generative tutor or complete microanatomy atlas.

## Additional labs in the review build

| Route | Try it | Scope |
| --- | --- | --- |
| `/labs/references` | [Hearts](infinity/after/reference-hearts.png) and [left kidneys](infinity/after/reference-kidneys.png) | Four v1.3 Human Reference Atlas examples. Select a mapped surface in one view to isolate the corresponding ontology term in both. Each reference fits independently. |
| `/labs/molecular` | [Protein ribbons](infinity/after/molecular.png), [calculated surface](infinity/after/molecular-surface.png), [DNA](infinity/after/dna.png), [RNA](infinity/after/rna.png) | Select a chain in an experimental record and rotate with the mouse or keyboard. The 3Dmol.js view requires WebGL 2. |
| `/labs/bioscale` | [Heart pathway](infinity/after/heart-path.png) | Kidney and transport, heart and contraction, skin and renewal, blood and oxygen. Linked readings explain scale transitions where dedicated human tissue and cell assets are absent. |
| `/labs/skin` | [Surface catalog](infinity/after/skin.png) | Filter surface landmarks and readings. Existing head hair, eyebrow hair, hand and foot nail plates are grouped geometry. |
| `/labs/radiology` | [MRI planes](infinity/after/mri.png) | Move a crosshair between axial, coronal and sagittal views of a population-average T1 volume. Adjust display width and level, inspect direction labels and open the unregistered atlas brain separately. |
| `/labs/embryology` | [Timeline](infinity/after/embryology.png) | Six post-fertilization milestones, cited readings and adult anatomical context. |
| `/labs/pathology` | [Concept comparisons](infinity/after/pathology.png) | Three self-checks compare function with asthma, atherosclerosis and cirrhosis. No pathological geometry or diagnostic interpretation. |

The coverage page separates the 56 newly adapted HRA surfaces, three molecular structures and one T1 volume from the original anatomy catalog. The cell panel includes readings on eight specialized cells. All use the same clearly labelled generic illustration.

### Local search commands

Press `/` and type “Isolate the left kidney”. Search again for “Show vessels” to compare the left renal artery and vein, or “Show microscopy” for the separate mouse specimen. “Compare heart and brain”, “Start a quiz”, “Explain this organ” and “Open lesson” are also supported. The command parser resolves exact, unambiguous names, restricts actions through Zod and uses explicit mappings for the heart, kidneys and cell. No generated code, external model, conversational AI, subscription or remote storage is involved.

### Verification and next dataset

`node tests/subpath.mjs` additionally builds the app under `/3d-biology/`, preserves the assessment deadline across a refresh, advances the test clock through timeout and reloads the MRI viewer. `node tests/offline.mjs /path/to/Anatomia-2.html` loads one local document, disconnects the network and checks the core viewer, microscope, kidney isolation, 3Dmol.js, MRI, paired organ viewer and About panel. This is a browser test through a local HTTP origin. File URL permissions vary.

Next reconcile the 20 disputed papilla-labelled nodes with the v1.3 kidney and ureter crosswalks. Keep them excluded until the publisher confirms their ownership and anatomical correspondence. Then add licensed human kidney microscopy with documented scale and expert annotations. Separate work remains for fully independent whole bodies, matched cellular assets, dental interiors, CT and X-ray imaging, validated clinical entries, official degree mappings, educator tools and optional AI.

The [final performance sample](PERFORMANCE_REPORT.md) includes the additional laboratories. The final explorer reached its first label in 1,158 ms and the home preview in 1,156 ms. The initial home transfer was 2,209,656 resource bytes. These single observations cannot establish a speed improvement.
