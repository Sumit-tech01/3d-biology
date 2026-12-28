"""Repack the numerical arrays losslessly. Sources in docs/SCIENTIFIC_DATA_SOURCES.md."""
import gzip
import hashlib
from pathlib import Path
import sys

import tifffile

source = Path(sys.argv[1])
dest = Path(__file__).resolve().parents[1] / 'public' / 'data'


def read(name, checksum, shape, dtype):
    path = source / (name + '.tif')
    if hashlib.sha256(path.read_bytes()).hexdigest() != checksum:
        raise ValueError('Unexpected source digest for ' + name)
    data = tifffile.imread(path)
    if data.shape != shape or data.dtype != dtype:
        raise ValueError('Unexpected specimen dimensions or precision')
    return data


def write(name, data):
    raw = data.astype(data.dtype.newbyteorder('<'), copy=False).tobytes()
    packed = gzip.compress(raw, compresslevel=6, mtime=0)
    if gzip.decompress(packed) != raw:
        raise ValueError('Failed roundtrip')
    (dest / (name + '.bin')).write_bytes(packed)


renal = read('kidney', '80c0799bc58b08cf6eaa53ecd202305eb42fd7bc73746cb6c5064dbeae7e8476',
             (16, 3, 512, 512), 'uint16')
division = read('mitosis', '2751ba667c4067c5d30817cff004aa06f6f6287f1cdbb5b8c9c6a500308cb456',
                (512, 512), 'uint8')
for index, plane in enumerate(renal):
    write(f'renal-{index + 1:02d}', plane)
write('division', division)
