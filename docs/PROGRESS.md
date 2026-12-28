# Progress

## Phase 0

Added AGENTS.md and the 14 reports in docs. Inspected the original bundle, architecture, source, license evidence and test workflows. Findings and baseline measurements are in REPOSITORY_AUDIT, PERFORMANCE_REPORT and TEST_REPORT. The cloud checkout resumed from a12242e after the first implementation pass. That merge has the same source tree as 001002c. Local-only commits were absent, so this branch reconstructs the work and repeats verification. Next gate covers catalog migration, provenance and navigation.

## Phase 1

Updated package.json, lockfile, README, tsconfig, pipeline/manifest.mjs, src/atlas/{catalog,assets,evidence,Regions,manifest}, src/{workspace.css,main,Guide,Dialogs,Viewer,models}, tests/{catalog,workspace}.mjs and architecture, feature, progress and test reports. Choose Regions → Head → Frontal bone → Sources for the record view. The new catalog validates links and imports old ordinals. Shared female geometry retains original proportions. Heuristic filtering and all clinical mappings require review. Next gate covers camera, picking, sections and saved states.

## Phases 2 and 4 · renderer and notebook slice

Changed package.json, README, src/{main,Viewer,models,software}, src/studio/{scene,Studio,studio.css}, tests/{workspace,software,scene}.mjs and docs/{ARCHITECTURE,FEATURE_MATRIX,TEST_REPORT,PROGRESS}. Open the scissors, choose a section and save it in Notebook. Reload to restore it. Existing lower-detail overviews and high-detail isolation remain. Progressive streaming, calibrated measurement, annotations, undo and guided dissections are outstanding. Phase 3 needs licensed new anatomy and correspondence evidence. Next use the existing permanent teeth and separate comparative specimens for teaching.

## Phases 5–7 · learning labs slice

Changed src/main.jsx, src/labs/{Labs,Microscope,specimens,labs.css}, src/atlas/manifest.json, pipeline/microscopy.py, public/credits.txt, 17 compressed public/data specimen planes, package.json, tests/{labs,specimens}.mjs and scientific, feature, coverage, performance, test and progress reports. Labs → BioScale → Left kidney → Mouse kidney slide connects the separate references. Dental → FDI 11 isolates the upper right central incisor surface. The new browser tests passed on desktop and mobile. Next steps include static delivery checks, then verified human tissues, registered geometry, molecular records and specialist review. The remainder of the roadmap is open.

## Delivery hardening slice

Implemented local bookmark export and clearing, a static content policy, a checkable model inventory and a standalone HTML edition. Updated .gitignore, README, package.json, vite.config.js, src/{main,Dialogs,workspace.css,atlas/assets}, pipeline/{standalone,coverage}.mjs, tests/{links,offline,workspace}.mjs, docs/{ANATOMY_COVERAGE,DEPLOYMENT,PERFORMANCE_REPORT,PROGRESS,SECURITY,TEST_REPORT}, docs/atlas-inventory.csv and eight screenshots. npm test and npm run test:offline passed. The standalone app was tested after one localhost document request. Direct file opening is blocked on the managed computer. See TEST_REPORT for the workflow matrix.

Phase 0 and the first scientific foundation are in place. Later phases remain partial. The next priority is exact source-to-surface attribution, followed by independently licensed and reviewed sex-specific, integumentary and histological coverage. Other gates include real-device profiling, measurement calibration, curriculum authority and clinical sign-off. See ROADMAP. No live deployment was requested for this replacement milestone.

## Project Infinity · Release A

Reworked the app shell, viewer, scenes, controls, route management and study tools. The original anatomy index and mesh order are intact. See [the visual tour](INFINITY.md) for the controls, route list, original and new captures, limitations and measured resource costs. The original suite ran before editing. The extended npm test passed all fifteen local acceptance workflows after fixing stale label callbacks, model resize timing, global search returning from dissection and two accessible names. Browser evidence covers local production builds only. Next integrate traceable PDB records and connected scale lessons. No medical validation or complete anatomical coverage is claimed.

## Project Infinity · additional reference sets and labs

Release A was verified locally and published on the review branch at e1d4ceb. The second milestone adds the HRA v1.3 paired organ viewer, 3Dmol.js with three experimental structures, a fixed-template NIfTI reader, four connected scale lessons, a surface and missing-content inventory for skin appendages, eight cell readings, a developmental timeline and pathology comparisons. The atlas search accepts local schema-validated commands and a small set of context-specific actions. There is no generative AI provider. See [the feature tour](INFINITY.md) and [reproducible source notes](SCIENTIFIC_DATA_SOURCES.md).

Known limits include unreviewed mappings, partial gross anatomy, no matched human renal microscopy, no specialist-cell geometry, limited physiology simulations and no official professional curriculum. The source describes removing renal papillae, yet the GLBs and crosswalk still include them. Reconcile these 20 excluded nodes with the kidney and ureter record owners before expanding the renal reference.

Final local production-bundle run passed npm test, including 62 local file checksums, full canvas interactions, reference and reading labs, route refreshes, targeted accessibility scans and mobile emulation. The separate subpath and timer test passed. See PERFORMANCE_REPORT for the observed startup cost.
