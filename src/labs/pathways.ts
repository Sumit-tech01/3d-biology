import type { Molecule } from './molecules';
import type { Slide } from './specimens';
type Step = {
  level: string;
  label: string;
  description: string;
  s?: number;
  id?: string;
  slide?: Slide;
  molecule?: Molecule;
};
type Pathway = { title: string; chapter: string; steps: Step[] };
export type Progress = { path: number; step: number };
const body = {
  level: 'Body',
  label: 'Human surface regions',
  s: 13,
  description:
    'Use external landmarks to orient yourself. Each step loads a separate representation. No continuous magnification or specimen registration is implied.',
};
const cell = {
  level: 'Cell · schematic',
  label: 'Generic cell cutaway',
  s: 11,
  description:
    'Use this general cell diagram to locate the major compartments. It does not depict the shape or organelle counts of the specialized cell.',
};
const mitochondrion = {
  level: 'Organelle · schematic',
  label: 'Mitochondrion',
  s: 11,
  id: 'Mitochondrion 1',
  description:
    'A folded inner membrane supports ATP production. Mitochondria also contain their own DNA.',
};
const nucleus = {
  level: 'Organelle · schematic',
  label: 'Nucleus',
  s: 11,
  id: 'Nucleus',
  description:
    'The nucleus holds chromosomes. A nucleated basal keratinocyte has a nucleus. A mature surface corneocyte has lost it.',
};
const dna: Step = {
  level: 'Molecule · 1BNA',
  label: 'B-DNA duplex',
  molecule: '1BNA',
  description:
    'Open a short synthetic duplex illustrating DNA structure. This record was not sampled from the tissue above.',
};
export const pathways: Pathway[] = [
  {
    title: 'Kidney and transport',
    chapter: '25-6-tubular-reabsorption',
    steps: [
      body,
      {
        level: 'System',
        label: 'Urinary system',
        s: 6,
        description:
          'The kidneys filter plasma and regulate fluid balance. Ureters carry urine to the bladder.',
      },
      {
        level: 'Organ',
        label: 'Left kidney',
        s: 6,
        id: 'Kidney.l',
        description:
          'At the medial hilum, vessels and the urinary outflow pass into or out of the organ. Compare the outer cortex with the deeper medulla in Reference anatomy.',
      },
      {
        level: 'Comparative tissue',
        label: 'Mouse kidney slide',
        slide: 'renal',
        description:
          'Inspect a separate mouse confocal stack. Species and imaging method differ from the human gross atlas. No human biopsy or confirmed glomerulus annotation is provided.',
      },
      {
        level: 'Cell · reading',
        label: 'Renal tubule epithelium',
        description:
          'Tubular epithelial cells return filtered solutes to the circulation. ATP powers the sodium pump that helps drive reabsorption. The generic cutaway illustrates shared organelles.',
      },
      cell,
      mitochondrion,
      dna,
    ],
  },
  {
    title: 'Heart and contraction',
    chapter: '19-2-cardiac-muscle-and-electrical-activity',
    steps: [
      body,
      {
        level: 'System',
        label: 'Cardiovascular system',
        s: 2,
        description:
          'The pulmonary and systemic circuits meet at the heart. Trace the vessels through the trunk.',
      },
      {
        level: 'Organ',
        label: 'Heart',
        s: 2,
        id: 'Heart',
        description:
          'The muscular wall provides force for ejection. Ventricular myocardium is thicker than atrial myocardium.',
      },
      {
        level: 'Tissue · gross landmark',
        label: 'Ventricular myocardium',
        s: 2,
        id: 'Left ventricle',
        description:
          'The left ventricle pumps blood into the aorta. This surface locates its wall. The cardiac muscle fibers described here require separate histology.',
      },
      {
        level: 'Cell · reading',
        label: 'Cardiomyocyte',
        description:
          'Cardiac muscle cells connect through intercalated discs. Gap junctions allow electrical current between cells. Contraction consumes ATP, much of it supplied by mitochondria.',
      },
      cell,
      mitochondrion,
      dna,
    ],
  },
  {
    title: 'Skin and renewal',
    chapter: '5-1-layers-of-the-skin',
    steps: [
      body,
      {
        level: 'System · surface landmarks',
        label: 'Integumentary structures',
        s: 13,
        description:
          'The skin and its appendages include hair, nails and glands. The atlas identifies external regions and selected appendage surfaces.',
      },
      {
        level: 'Organ · surface landmark',
        label: 'Skin of the forehead',
        s: 13,
        id: 'Frontal region.l',
        description:
          'This regional surface locates the left forehead. Its mesh does not separate the epidermis from the underlying dermis.',
      },
      {
        level: 'Tissue · reading',
        label: 'Epidermis',
        description:
          'The epidermis is a stratified squamous epithelium. Basal cells divide near its interface with the dermis. The dermis supplies support and contains blood vessels.',
      },
      {
        level: 'Cell · reading',
        label: 'Basal keratinocyte',
        description:
          'Keratinocytes arise near the base of the epidermis. As they move outward they differentiate and eventually lose the nucleus. Use the schematic for a nucleated stage only.',
      },
      cell,
      nucleus,
      dna,
    ],
  },
  {
    title: 'Blood and oxygen',
    chapter: '18-3-erythrocytes',
    steps: [
      body,
      {
        level: 'System',
        label: 'Pulmonary airways',
        s: 4,
        description:
          'The respiratory system brings air toward the alveoli, where oxygen crosses into pulmonary capillaries.',
      },
      {
        level: 'Organ',
        label: 'Right lung',
        s: 4,
        id: 'Right lung',
        description:
          'The respiratory surface lies inside the lung. This model shows the lobes at gross scale.',
      },
      {
        level: 'Tissue · reading',
        label: 'Blood',
        description:
          'Blood is a fluid connective tissue. Plasma carries cells and dissolved substances through the pulmonary capillary network.',
      },
      {
        level: 'Cell · reading',
        label: 'Erythrocyte',
        description:
          'A mature human red blood cell lacks a nucleus and mitochondria. This path goes directly to its oxygen-carrying protein.',
      },
      {
        level: 'Molecule · 4HHB',
        label: 'Human hemoglobin',
        molecule: '4HHB',
        description:
          'Four subunits each carry a heme group. Inspect an experimental deoxygenated structure.',
      },
    ],
  },
];
