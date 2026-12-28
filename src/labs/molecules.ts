import { z } from 'zod';
const molstar =
  'https://raw.githubusercontent.com/molstar/molstar/f8aeb7fad86d44099d7c17647257e206aac4ba0c/packages/seq/examples/fixtures/structures/';
const record = z.object({
  id: z.enum(['4HHB', '1BNA', '1EHZ']),
  name: z.string(),
  source: z.url(),
  doi: z.string(),
  authors: z.string(),
  version: z.string(),
  species: z.string(),
  resolution: z.number().positive(),
  description: z.string(),
  digest: z.string().regex(/^[0-9a-f]{64}$/),
  format: z.enum(['pdb', 'cif']),
  chains: z.string().array().nonempty(),
});
export const molecules = record.array().parse([
  {
    id: '4HHB',
    name: 'Deoxyhemoglobin',
    source: molstar + '4HHB.cif.gz',
    doi: '10.1016/0022-2836(84)90472-8',
    authors: 'G. Fermi, M. F. Perutz, B. Shaanan and R. Fourme (1984)',
    version: '4.3',
    species: 'Human',
    resolution: 1.74,
    description:
      'Two alpha chains (A and C) and two beta chains (B and D) form the hemoglobin tetramer. Look for the heme groups in each subunit. This is a deoxygenated form.',
    format: 'cif',
    digest: '6f41c480c041388976352af8212da8c6fb6fad0c406fa2b84db12118892eb19b',
    chains: ['A', 'B', 'C', 'D'],
  },
  {
    id: '1BNA',
    name: 'B-DNA dodecamer',
    source:
      'https://raw.githubusercontent.com/biotite-dev/biotite/49f43de9dacb3b01f79d7aed43a72b98f5778f5d/tests/structure/data/base_pairs/1bna.pdb',
    doi: '10.1073/pnas.78.4.2179',
    authors:
      'H. R. Drew, R. M. Wing, T. Takano, C. Broka, S. Tanaka, K. Itakura and R. E. Dickerson (1981)',
    version: 'Revision 3 · 2009-02-24',
    species: 'Synthetic DNA duplex',
    resolution: 1.9,
    description:
      'Two strands of twelve nucleotides wind around a common axis. Rotate to compare the major and minor grooves. This short experimental duplex illustrates the B form of DNA.',
    format: 'pdb',
    digest: '9c994f2f173a60b6ce37ab8077e8f12d592fb890799fbdee3c6ad352c51e7845',
    chains: ['A', 'B'],
  },
  {
    id: '1EHZ',
    name: 'Phenylalanine tRNA',
    source: molstar + '1EHZ.cif.gz',
    doi: '10.1017/S1355838200000364',
    authors: 'H. Shi and P. B. Moore (2000)',
    version: '1.4',
    species: 'Yeast',
    resolution: 1.93,
    description:
      'A single RNA chain folds into an L shape. The anticodon loop and the amino acid attachment end occupy opposite ends of the folded molecule. Modified nucleotides are present.',
    format: 'cif',
    digest: '0ad5fc52452739f3d09726915314453a0d3de84d9a0f9a866da8da6fecd3e293',
    chains: ['A'],
  },
]);
export type Molecule = (typeof molecules)[number]['id'];
