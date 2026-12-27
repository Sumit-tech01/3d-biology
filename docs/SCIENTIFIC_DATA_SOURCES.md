# Scientific intake

Record publisher, record locator, version, acquisition method, transformations, rights and privacy before accepting a dataset. Verify dimensions, axes, checksums and field mappings. Record medical review independently. See public/credits.txt and ASSET_LICENSES.md.

Z-Anatomy and BodyParts3D provide adapted surfaces and associated definitions. The separate HRA reference covers five organs. Lookups may point to a parent article. Nearby links estimate proximity, without evidence of functional relationships. Investigate UBERON, Cell Ontology and GO with explicit versioned crosswalks. No ontology assertions or verified donor registrations are present.

## Specimen records

Both source checksums match the [v0.24.0 registry](https://github.com/scikit-image/scikit-image/blob/v0.24.0/skimage/data/_registry.py). See [upstream acquisition and rights](https://github.com/scikit-image/scikit-image/blob/v0.24.0/skimage/data/_fetchers.py).

- [kidney.tif](https://gitlab.com/scikit-image/data/-/raw/2cdc5ce89b334d28f06a58c9f0ca21aa6992a5ba/kidney-tissue-fluorescence.tif) is Genevieve Buckley's prepared mouse kidney specimen, 2018, Nikon C1 confocal. 16 planes of 3 × 512 × 512 unsigned 16-bit values. Emission order 450/515/605 nm, 1.24 µm per XY sample, 1.25 µm per Z step. Display maps the observed 12-bit range to blue, green and red with adjustable gain. No stain identity or human correspondence inferred.
- [mitosis.tif](https://gitlab.com/scikit-image/data/-/raw/2cdc5ce89b334d28f06a58c9f0ca21aa6992a5ba/AS_09125_050116030001_D03f00d0.tif) is David Root's 512 × 512 unsigned 8-bit grayscale human cell field, [Moffat et al. 2006](https://doi.org/10.1016/j.cell.2006.01.040). No physical scale or phase labels supplied here.

Save as the two short names above and run python pipeline/microscopy.py DIRECTORY with Python 3.12, tifffile 2026.12.12 and NumPy 2.3.5. The converter checks hashes, dimensions and precision and repacks raw samples losslessly. node tests/specimens.mjs compares the concatenated samples against the independent TIFF arrays. Regenerate the asset registry with node pipeline/manifest.mjs --write after verification. Only compressed arrays are tracked.
