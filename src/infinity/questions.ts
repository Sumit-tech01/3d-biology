import type { RecordRef } from '../atlas/catalog';
export const reading =
  'https://openstax.org/books/anatomy-and-physiology-2e/pages/';
const prompts: [string, number, string, string, string][] = [
  [
    'Trunk',
    2,
    'Heart',
    'Look for the tapered apex below the great vessels. The two ventricles pump blood through the pulmonary and systemic circuits.',
    '19-1-heart-anatomy',
  ],
  [
    'Trunk',
    4,
    'Right lung',
    'The horizontal and oblique fissures divide the right lung into three lobes. Gas exchange takes place in alveoli within the lobes.',
    '22-2-the-lungs',
  ],
  [
    'Trunk',
    6,
    'Kidney.l',
    'The indentation on the medial border is the hilum. The renal vessels and ureter pass through this gateway.',
    '25-3-gross-anatomy-of-the-kidney',
  ],
  [
    'Trunk',
    6,
    'Urinary bladder',
    'The bladder is a hollow pelvic reservoir. Its muscular wall contracts to move urine into the urethra.',
    '25-2-gross-anatomy-of-urine-transport',
  ],
  [
    'Trunk',
    5,
    'Liver',
    'A broad dome rests under the diaphragm. Hepatocytes process incoming nutrients and secrete bile.',
    '23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder',
  ],
  [
    'Trunk',
    5,
    'Stomach',
    'The longer, convex border forms the greater curvature. Muscle in the wall mixes food with gastric secretions.',
    '23-4-the-stomach',
  ],
  [
    'Trunk',
    5,
    'Pancreas',
    'The head sits in the curve of the duodenum. The narrow tail extends toward the spleen. Acinar cells secrete digestive enzymes.',
    '23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder',
  ],
  [
    'Skeleton',
    1,
    'Femur.l',
    'The rounded head joins the hip socket. Two large condyles at the other end meet the tibia at the knee.',
    '8-4-bones-of-the-lower-limb',
  ],
  [
    'Skeleton',
    1,
    'Tibia.r',
    'The broad upper end receives weight from the femur. The medial malleolus projects from its lower end at the ankle.',
    '8-4-bones-of-the-lower-limb',
  ],
  [
    'Skeleton',
    1,
    'Humerus.l',
    'The rounded head articulates with the scapula. At the elbow, the trochlea meets the ulna and the capitulum meets the radius.',
    '8-2-bones-of-the-upper-limb',
  ],
  [
    'Skeleton',
    1,
    'Scapula.l',
    'A prominent spine runs across the back of this triangular bone. The glenoid cavity receives the head of the humerus.',
    '8-1-the-pectoral-girdle',
  ],
  [
    'Skeleton',
    1,
    'Skull',
    'The rounded cranial vault encloses the brain. The facial bones form the rims of the orbits and support the nose and mouth.',
    '7-2-the-skull',
  ],
  [
    'Skeleton',
    1,
    'Vertebral column',
    'Stacked vertebrae form the vertebral canal around the spinal cord. The column supports the head and transfers weight toward the pelvis.',
    '7-3-the-vertebral-column',
  ],
  [
    'Head',
    3,
    'Brain',
    'Paired cerebral hemispheres dominate the view. The brain integrates sensory information and coordinates movement.',
    '13-2-the-central-nervous-system',
  ],
  [
    'Head',
    3,
    'Cerebellum',
    'The fine folds are called folia. The cerebellum helps correct movements by comparing intended and actual performance.',
    '13-2-the-central-nervous-system',
  ],
  [
    'Head',
    3,
    'Right eye',
    'The curved cornea at the front admits and refracts light. Photoreceptors in the retina convert light into neural signals.',
    '14-1-sensory-perception',
  ],
  [
    'Head',
    5,
    'Tongue',
    'The broad muscular base narrows toward a mobile tip. Tongue muscles position food for chewing and swallowing.',
    '23-3-the-mouth-pharynx-and-esophagus',
  ],
];
export function questions(groups: RecordRef[][]) {
  return prompts.map(([topic, s, id, why, chapter]) => {
    const item = groups[s].find((x) => x.id === id);
    if (!item) throw Error('Missing assessment model ' + id);
    return { topic, item, why, source: reading + chapter };
  });
}
