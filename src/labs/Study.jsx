import { useState } from 'react';
import { reading } from '../infinity/questions';
import { ArrowRight } from 'lucide-react';
const skin = [
  [
    'Skin surface',
    'Forehead skin covers the frontal region. This view identifies a surface landmark without distinguishing layers.',
    'Frontal region.l',
  ],
  [
    'Scalp hair',
    'Hair shafts consist of compact keratinized cells. The model groups many hairs into one surface.',
    'Hairs of head',
  ],
  [
    'Eyebrow hair',
    'Eyebrow hairs help divert moisture away from the eyes. Each side is grouped.',
    'Hairs of eyebrow.l',
    'Hairs of eyebrow.r',
  ],
  [
    'Fingernail plate',
    'The hard keratin plate protects the distal finger and supports fine touch. The model groups plates on each hand.',
    'Nail plate.l',
    'Nail plate.r',
  ],
  [
    'Toenail plate',
    'A nail plate grows distally over the nail bed. Plates are grouped by foot.',
    'Nail plate (foot).l',
    'Nail plate (foot).r',
  ],
  [
    'Nail folds',
    'The soft tissue bordering a nail helps protect the margin between the plate and skin. These models show the surrounding finger region.',
    'Perionyx.l',
    'Perionyx.r',
  ],
  [
    'Epidermis',
    'The outer stratified epithelium helps limit water loss. The epidermis lacks its own blood vessels.',
  ],
  [
    'Dermis',
    'Connective tissue beneath the epidermis contains vessels, sensory endings and skin appendages.',
  ],
  [
    'Hypodermis',
    'Loose connective and adipose tissue below the dermis help cushion deeper structures.',
  ],
  [
    'Hair root and follicle',
    'The root lies below the surface inside the follicle. Dividing matrix cells in the bulb contribute to shaft growth.',
  ],
  [
    'Sweat glands',
    'Eccrine glands send watery secretion to the surface through ducts. Evaporation helps remove heat.',
  ],
  [
    'Sebaceous glands',
    'These glands release lipid-rich sebum, often into hair follicles.',
  ],
  [
    'Nail bed',
    'The bed supports the overlying plate. Its vascular tissue contributes to the pink appearance beneath a translucent nail.',
  ],
  [
    'Nail matrix',
    'Dividing epithelial cells produce new material for the growing nail plate.',
  ],
];
export function Skin({ groups, go, to }) {
  const [filter, choose] = useState('All');
  return (
    <div className="page">
      <div className="kicker">Integumentary system</div>
      <h1>Skin, hair and nails</h1>
      <p>
        Explore external landmarks and check where surface geometry ends.
        Microscopic layers, glands and the nail matrix have reading material
        only. No matched histology is attached.
      </p>
      <div className="rowActions">
        {['All', '3D surface', 'Reading only'].map((key) => (
          <button
            key={key}
            aria-pressed={filter === key}
            className={filter === key ? 'action' : 'secondary'}
            onClick={() => choose(key)}
          >
            {key}
          </button>
        ))}
        <button className="textlink" onClick={() => to('/labs/bioscale')}>
          BioScale Navigator <ArrowRight />
        </button>
      </div>
      <div className="lessonCards">
        {skin.map(([name, desc, ...ids], i) => {
          const type = ids.length ? '3D surface' : 'Reading only';
          if (filter !== 'All' && type !== filter) return null;
          const chapter =
            i === 0 || (i >= 6 && i <= 8)
              ? '5-1-layers-of-the-skin'
              : '5-2-accessory-structures-of-the-skin';
          return (
            <section className="sheet" key={name}>
              <div className="kicker">{type}</div>
              <h2>{name}</h2>
              <p>{desc}</p>
              <div className="rowActions">
                {ids.map((id) => {
                  const item = groups[13].find((x) => x.id === id);
                  return (
                    <button
                      className="secondary"
                      key={id}
                      onClick={() => go(item)}
                    >
                      Inspect {item.side || 'surface'}
                    </button>
                  );
                })}
                <a
                  href={reading + chapter}
                  className="textlink"
                  target="_blank"
                  rel="noreferrer"
                >
                  OpenStax ↗
                </a>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
const milestones = [
  [
    'Day 0',
    'Fertilization',
    'Fusion of the gametes brings together maternal and paternal chromosomes. The resulting zygote begins development as a single cell.',
    '28-1-fertilization',
    12,
    'Uterine tubes',
    'Uterine tubes',
  ],
  [
    'Week 1',
    'Cleavage and implantation',
    'Cleavage increases cell number without comparable growth in total size. The blastocyst reaches the uterus, and implantation typically begins toward the end of the first week.',
    '28-2-embryonic-development',
    12,
    'Uterus',
    'Uterus',
  ],
  [
    'Week 2',
    'The bilaminar disc',
    'The inner cell mass forms two layers, the epiblast and hypoblast. The amniotic cavity and yolk sac develop on opposite sides of the disc.',
    '28-2-embryonic-development',
    12,
    'Uterus',
    'Uterus',
  ],
  [
    'Week 3',
    'Gastrulation',
    'Cells moving through the primitive streak establish endoderm, mesoderm and ectoderm. The neural plate develops from ectoderm.',
    '28-2-embryonic-development',
    3,
    'Spinal cord',
    'Spinal cord',
  ],
  [
    'Weeks 4–8',
    'Organ formation',
    'Body folding and organ formation reshape the embryo. The early heart tube loops, and partitions develop that will separate the chambers.',
    '28-2-embryonic-development',
    2,
    'Heart',
    'Heart',
  ],
  [
    'Week 9 to birth',
    'Fetal development',
    'Growth and functional maturation continue. The lungs develop progressively more complex airways and gas-exchange regions. Surfactant helps reduce surface tension.',
    '28-3-fetal-development',
    4,
    'Right lung',
    'Right lung',
  ],
];
export function Embryology({ groups, go }) {
  const [i, set] = useState(0);
  const [period, title, copy, chapter, s, id, label] = milestones[i];
  return (
    <div className="page">
      <div className="kicker">Embryology Lab · Reading timeline</div>
      <h1>Human development</h1>
      <p>
        Approximate time after fertilization. Obstetric gestational age usually
        runs about two weeks ahead of this timeline. Linked adult models provide
        anatomical context. No embryonic or fetal meshes are included.
      </p>
      <div className="rowActions">
        {milestones.map(([date], k) => (
          <button
            key={date}
            className={k === i ? 'action' : 'secondary'}
            aria-pressed={i === k}
            onClick={() => set(k)}
          >
            {date}
          </button>
        ))}
      </div>
      <section className="sheet" aria-live="polite">
        <div className="kicker">{period}</div>
        <h2>{title}</h2>
        <p>{copy}</p>
        <div className="rowActions">
          <button
            className="secondary"
            onClick={() => go(groups[s].find((x) => x.id === id))}
          >
            Adult anatomy · {label}
          </button>
          <a
            className="textlink"
            target="_blank"
            rel="noreferrer"
            href={reading + chapter}
          >
            OpenStax · Chapter 28 ↗
          </a>
        </div>
      </section>
      <div className="rowActions">
        <button
          className="secondary"
          disabled={i === 0}
          onClick={() => set(i - 1)}
        >
          Earlier stage
        </button>
        <button
          className="action"
          disabled={i === milestones.length - 1}
          onClick={() => set(i + 1)}
        >
          Later stage <ArrowRight />
        </button>
      </div>
    </div>
  );
}
const cases = [
  [
    'Asthma',
    4,
    'Right lung',
    'Air moves through open conducting airways toward the gas-exchange region.',
    'Airway inflammation, smooth muscle constriction and mucus can limit airflow.',
    'Which change directly narrows the airways?',
    ['Airway smooth muscle contraction', 'Increased red cell count'],
    0,
    'https://www.nhlbi.nih.gov/health/asthma',
    '22-1-organs-and-structures-of-the-respiratory-system',
  ],
  [
    'Atherosclerosis',
    2,
    'Aorta',
    'Arterial walls transport blood under pressure. A patent lumen allows blood to flow.',
    'Plaque in the artery wall can narrow the lumen. Disruption of plaque can trigger a clot.',
    'Where does atherosclerotic plaque form?',
    ['In a heart valve leaflet only', 'In the artery wall'],
    1,
    'https://www.nhlbi.nih.gov/health/atherosclerosis',
    '20-1-structure-and-function-of-blood-vessels',
  ],
  [
    'Cirrhosis',
    5,
    'Liver',
    'Blood arriving from the hepatic artery and portal vein enters small channels called sinusoids.',
    'Extensive fibrosis and regenerative nodules distort the liver architecture and can increase resistance to portal blood flow.',
    'Which change can contribute to portal hypertension?',
    ['Scar tissue impeding blood flow', 'A larger lung volume'],
    0,
    'https://www.niddk.nih.gov/health-information/liver-disease/cirrhosis',
    '23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder',
  ],
];
export function Pathology({ groups, go }) {
  const [i, set] = useState(0),
    [choice, answer] = useState(null);
  const [name, s, id, baseline, change, quiz, options, key, url, chapter] =
    cases[i];
  return (
    <div className="page">
      <div className="kicker">Pathology Lab · Concept comparisons</div>
      <h1>How disease changes function</h1>
      <p>
        Compare mechanisms in short readings. The linked reference anatomy does
        not depict disease. No diagnostic images, treatment guidance or patient
        assessments are provided.
      </p>
      <div className="rowActions">
        {cases.map(([title], k) => (
          <button
            key={title}
            aria-pressed={k === i}
            className={k === i ? 'action' : 'secondary'}
            onClick={() => {
              set(k);
              answer(null);
            }}
          >
            {title}
          </button>
        ))}
      </div>
      <div className="lessonCards">
        <div className="sheet">
          <h2>Normal function</h2>
          <p>{baseline}</p>
          <a
            className="textlink"
            href={reading + chapter}
            target="_blank"
            rel="noreferrer"
          >
            OpenStax A&amp;P 2e ↗
          </a>
        </div>
        <div className="sheet">
          <h2>{name}</h2>
          <p>{change}</p>
          <a className="textlink" href={url} target="_blank" rel="noreferrer">
            NIH · {name} ↗
          </a>
        </div>
      </div>
      <section className="sheet">
        <h2>{quiz}</h2>
        <div className="rowActions">
          {options.map((option, k) => (
            <button className="secondary" key={k} onClick={() => answer(k)}>
              {option}
            </button>
          ))}
        </div>
        {choice !== null && (
          <p role="status">
            <b>{choice === key ? 'Correct. ' : 'Review the mechanism. '}</b>
            {change}
          </p>
        )}
        <button
          className="textlink"
          onClick={() => go(groups[s].find((x) => x.id === id))}
        >
          Inspect reference anatomy · {id} <ArrowRight />
        </button>
      </section>
    </div>
  );
}
