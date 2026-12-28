# Rights register

Keep public/credits.txt with any authorized copy. Commercial redistribution remains on hold.

- [Z-Anatomy models](https://github.com/Z-Anatomy/Models-of-human-anatomy/tree/4a317a3b751835be3f4dcbc5550d3b7cd2cb8e97) declares CC BY-SA 4.0 with exceptions. The License.txt Google document returned 403. BodyParts3D is credited under CC BY-SA 2.1 Japan. Ear and kidney sources include NC terms. Confirm the exact incorporated parts and compatibility before release.
- Z-Anatomy and Wikipedia definitions credit CC BY-SA 3.0 with adapted entries under BY-SA 4.0. Retain attribution links. Exact revisions and translation accuracy unresolved.
- [HRA v1.2](https://github.com/hubmapconsortium/hra-kg/tree/main/digital-objects/ref-organ) by Kristen Browne and Heidi Schlehlein, 2024. Checked metadata for uterus, left and right uterine tubes and ovaries. Five DOIs in credits declare CC BY 4.0. Geometry is adapted.
- Original schematic and decorative generated graphics have no stated external reuse license. OpenStax and YouTube are external references. No video redistribution.
- Inter OFL, Lucide ISC with upstream icon notices, React, Three and Zod MIT. Keep their notices. Project license remains UNLICENSED.

Microscopy uses two CC0 source records from scikit-image v0.24.0. Their copyright and acquisition notes match the pinned registry. CC0 allows copying and transformation. See SCIENTIFIC_DATA_SOURCES and credits for the primary records, authors, wavelength mapping and source digests. No patient identifiers are included.

## Project Infinity additions

All lesson text and mappings remain unreviewed. See [the scientific source notes](SCIENTIFIC_DATA_SOURCES.md) for frozen revisions. The notices in [credits.txt](../public/credits.txt) accompany regular and standalone builds.

| Resource | Rights and attribution | Changes |
| --- | --- | --- |
| Human Reference Atlas v1.3, four heart and left kidney references | Kristen Browne and Heidi Schlehlein, 2024. Each record specifies [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), including commercial reuse with attribution and change disclosure. Original Visible Human data from the National Library of Medicine. | Apply source transforms and repack geometry. Preserve attribution, DOIs and changes. |
| PDB 4HHB, 1BNA and 1EHZ | Coordinate data under [wwPDB CC0](https://www.wwpdb.org/about/usage-policies). Cite the structures and primary papers. These terms cover the coordinate records, with no claim to ownership of the papers. | 1BNA losslessly gzipped. 4HHB and 1EHZ retain original gzip bytes. Colors, surfaces and bonds computed for viewing. |
| 3Dmol.js 3.0.0 | University of Pittsburgh and contributors, BSD-3-Clause. Include bundled licenses. | Disable the unused string callback evaluator at build time. Synchronous surface calculation avoids blob workers. |
| ICBM 152 nonlinear 2009a symmetric T1 template | [MNI notice](https://github.com/templateflow/tpl-MNI152NLin2009aSym/blob/a90a819ddd4686d7abfdab4a5f1d7e6fab3ada1b/LICENSE) permits distribution for any purpose with copyright notice. Retain Nilearn BSD notice for the converted version. | Retain the exact converted gzip stream. Display window and orientation affect the canvas only. |

These permissions do not remove the legacy noncommercial restrictions elsewhere in the atlas.
