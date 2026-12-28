# Scientific intake

Record publisher, record locator, version, acquisition method, transformations, rights and privacy before accepting a dataset. Verify dimensions, axes, checksums and field mappings. Record medical review independently. See public/credits.txt and ASSET_LICENSES.md.

Z-Anatomy and BodyParts3D provide adapted surfaces and associated definitions. The separate HRA reference covers five organs. Lookups may point to a parent article. Nearby links estimate proximity, without evidence of functional relationships. Investigate UBERON, Cell Ontology and GO with explicit versioned crosswalks. No ontology assertions or verified donor registrations are present.

## Specimen records

Both source checksums match the [v0.24.0 registry](https://github.com/scikit-image/scikit-image/blob/v0.24.0/skimage/data/_registry.py). See [upstream acquisition and rights](https://github.com/scikit-image/scikit-image/blob/v0.24.0/skimage/data/_fetchers.py).

- [kidney.tif](https://gitlab.com/scikit-image/data/-/raw/2cdc5ce89b334d28f06a58c9f0ca21aa6992a5ba/kidney-tissue-fluorescence.tif) is Genevieve Buckley's prepared mouse kidney specimen, 2018, Nikon C1 confocal. 16 planes of 3 × 512 × 512 unsigned 16-bit values. Emission order 450/515/605 nm, 1.24 µm per XY sample, 1.25 µm per Z step. Display maps the observed 12-bit range to blue, green and red with adjustable gain. No stain identity or human correspondence inferred.
- [mitosis.tif](https://gitlab.com/scikit-image/data/-/raw/2cdc5ce89b334d28f06a58c9f0ca21aa6992a5ba/AS_09125_050116030001_D03f00d0.tif) is David Root's 512 × 512 unsigned 8-bit grayscale human cell field, [Moffat et al. 2006](https://doi.org/10.1016/j.cell.2006.01.040). No physical scale or phase labels supplied here.

Save as the two short names above and run python pipeline/microscopy.py DIRECTORY with Python 3.12, tifffile 2026.12.12 and NumPy 2.3.5. The converter checks hashes, dimensions and precision and repacks raw samples losslessly. node tests/specimens.mjs compares the concatenated samples against the independent TIFF arrays. Regenerate the asset registry with node pipeline/manifest.mjs --write after verification. Only compressed arrays are tracked.

## Project Infinity reference records

### Human Reference Atlas

[Source registry](../src/labs/reference-index.json) records each asset URL, original SHA-256, DOI, metadata, ontology term, packed surface index and withheld node. [Importer](../pipeline/references.mjs) checks the source GLB, crosswalk and license metadata against the v1.3 manifests at hra-kg revision 7950003fff8a837f252551eb777055cfd8186e6d. The exact GLBs are from ac5fc7cd74451c24b0cd4117b72ced15d194cb6a before the repository moved large files. The four source files match their manifests.

| Organ | Female DOI | Male DOI |
| --- | --- | --- |
| Heart | [HBM449.SHRV.225](https://doi.org/10.48539/HBM449.SHRV.225) | [HBM564.WKNG.249](https://doi.org/10.48539/HBM564.WKNG.249) |
| Left kidney | [HBM449.JPXL.964](https://doi.org/10.48539/HBM449.JPXL.964) | [HBM759.JKKF.434](https://doi.org/10.48539/HBM759.JKKF.434) |

The importer applies the node world matrix, converts base colors to sRGB, rounds positions to 1/30,000 of a model unit, retains triangle indices and uses the existing packed renderer format with zero added occlusion. The viewer recomputes normals. Original meshes and landmarks retain their IDs. The kidney v1.3 description says papillae were removed, while the actual nodes and crosswalk still include UBERON:0001228. We excluded 11 female and 9 male nodes, leaving 15 and 13 included surfaces respectively. Each heart has 14. Equally labelled groups refer to ontology terms. Neither the subjects nor surfaces are registered to the base atlas.

### Protein Data Bank

[Record definitions](../src/labs/molecules.ts) include authors, versions, source locations, record checksums, chain IDs and DOIs. [Importer](../pipeline/molecules.mjs) verifies the original bytes before writing the local record. The Mol* test fixtures at f8aeb7fad86d44099d7c17647257e206aac4ba0c include the source URLs and SHA-256 for [4HHB](https://www.rcsb.org/structure/4HHB) and [1EHZ](https://www.rcsb.org/structure/1EHZ). The Biotite PDB snapshot of [1BNA](https://www.rcsb.org/structure/1BNA) is pinned to 49f43de9dacb3b01f79d7aed43a72b98f5778f5d. RCSB direct downloads were blocked in the build environment. The included experimental records are the identified archived revisions. Calculated ball-and-stick bonds and van der Waals surfaces are display methods.

### MRI

[Converted NIfTI](https://github.com/nilearn/nilearn/blob/5fda1b5e3d90f3171f7f99715c1d669d8178708a/nilearn/datasets/data/mni_icbm152_t1_tal_nlin_sym_09a_converted.nii.gz) from Nilearn. [Template attribution](https://github.com/templateflow/tpl-MNI152NLin2009aSym/tree/a90a819ddd4686d7abfdab4a5f1d7e6fab3ada1b) to Fonov, Evans, Botteron, Almli, McKinstry and Collins. The Nilearn prose calls the template asymmetric, while the distributed filename specifies sym_09a. Every one of the 44,037 X-axis lines in this file is exactly mirror symmetric. The app identifies the stored template as ICBM 152, 2009a. Use this average for educational orientation only.

The fixed reader accepts a single 197 × 233 × 189 uint8 volume with 1 mm voxels, a positive RAS affine and origin index (98, 134, 72). No patient data, upload path, registration, interpolation or diagnostic overlay. [Volume tests](../tests/volume.mjs) check the original SHA-256, header and samples along all three axes. The [runtime manifest](../src/atlas/manifest.json) tracks SHA-256 and byte lengths of every local data file.

### Reproduction

The optional commands `node pipeline/references.mjs --fetch` and `node pipeline/molecules.mjs --fetch` retrieve pinned upstream data. Review rights, model correspondence and all differences before using `node pipeline/manifest.mjs --write`. Without the fetch flag, tests only check local files. Internet access is unnecessary for the regular build after package installation.
