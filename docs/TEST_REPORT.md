# Verification

Phase 0 ran tests/data.mjs and tests/browser.mjs on the production bundle. Baseline buffer, article, assembly and label assertions passed. Chromium exercised 20 nonempty canvas checks, camera controls, overlays, isolation, keyboard navigation, quiz completion and mobile workflow. A supplemental probe checked responses and video dialog with external playback mocked. No uncaught errors. GitHack delivery and media playback remain unverified. These tests cannot establish medical accuracy.

Phase 1 reran npm run check, production build, browser.mjs and workspace.mjs. The 37 original asset digests, schemas, bookmark import, 28 FDI mapping keys, buffer and reference checks passed. Chromium passed index failure and retry, region navigation, evidence, responsive and original workflows. Axe on desktop and mobile initial views reported no violations of the selected WCAG 2.0/2.1 A/AA rules after labeling mobile Search. This does not establish WCAG conformance. npm audit found zero known vulnerabilities. Three.js exceeds Vite's 500 kB chunk advisory.

The studio slice passed strict typechecking, mathematical and invalid-scene tests, production build, the original browser workflow and extended Chromium tests. Frame comparisons use an RGBA grid of 16 × 16 tiles normalized by visible area with a 0.004 threshold to allow antialiasing noise. The restored oblique section differed by 0.00000167 after reload. Hide/restore, plane reversal, export payload, scene deletion, keyboard-only search and the studio axe scan passed. A separate Chromium test at 390 × 844 with WebGL disabled counted 40,686 visible pixels before a sagittal section and 20,345 after it, returning to the original count on reset.

The lab build passed new specimen tests and tests/labs.mjs. The browser exercised all six scale steps, both microscopy datasets, corrupt plane recovery, red channel suppression, plane changes, keyboard pan, zoom and reset, all 28 tooth selectors and isolation of FDI 11 and 36. Selected axe rules passed for BioScale, the kidney dialog and dental panel. Mobile slide width fit the dialog.

## Final production pass

npm test passed on the restored checkout. npm run check also passed after adding the CSV consistency test. npm run test:offline passed separately. The browser suite covers the requested workflows as follows.

| Brief | Executed checks |
|---|---|
| 1–7 | browser.mjs loads an initial visible model, switches systems, combines compatible layers, selects a label, isolates, restores and navigates from search. |
| 8 | workspace.mjs checks sagittal area and cut reversal, moves an oblique plane and compares restored frames. software.mjs repeats sectioning with WebGL disabled. |
| 9–11 | labs.mjs traverses the renal path, displays the comparative tissue stack and independent human cell sample, then selects numbered surfaces. |
| 12 | browser.mjs answers five practice questions and checks the score screen. |
| 13–14 | workspace.mjs reloads a named scene, checks its frame and note export, deletes the scene, then uses keyboard search to isolate the heart. It also tests bookmark export and deletion. |
| 15 | Invalid index and specimen responses trigger recovery controls. Both retry paths passed. |

Local links and 54 dataset files passed checks. External source URL forms and video IDs are checked syntactically. Live OpenStax, YouTube and public GitHack availability could not be verified from this network. No claim of comprehensive external link health. CSP in the production build was active during testing.

Direct file navigation was blocked by managed Chromium. The standalone test streamed only the HTML from localhost, disabled networking following the document load and asserted zero secondary HTTP requests. The atlas, microscope and isolated kidney worked. Local file storage and launching the HTML directly on other browsers remain unverified.

Captured [desktop](screenshots/desktop.png), [tablet](screenshots/tablet.png), [mobile](screenshots/mobile.png), [section](screenshots/section.png), [scale path](screenshots/bioscale.png), [microscope](screenshots/microscope.png), [mobile slide](screenshots/mobile-slide.png) and [dental](screenshots/dental.png). Reproduce with CAPTURES="$PWD/docs/screenshots" npm test.

## Project Infinity

The extended checks are described in [INFINITY.md](INFINITY.md). The first milestone passed the local suite before the added datasets. The subsequent local checks caught and corrected an assessment loading guard that could disable distractors. The spotter test now requires four enabled choices on every loaded question. The separate static-prefix test builds outside the checkout, checks timer restoration and expiry, and refreshes an MRI deep link.

Use `npm test` for the main workflow and `node tests/subpath.mjs` for the static-prefix check. Set `CAPTURES` to a new directory for screenshots. The before bundle had neither a separate homepage nor a comparison view. Existing screenshot fixtures are historical examples. Medical accuracy, video playback, production routing, sign-in restrictions on Vercel previews and real-device performance require separate verification.
