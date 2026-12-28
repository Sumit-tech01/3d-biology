import { useState } from 'react';
import { reading } from './questions';
import { Activity, ArrowRight } from 'lucide-react';
import { Slider } from '../studio/Studio';
import { systems } from '../lessons';
const scenarios = [
  {
    name: 'Cardiac output',
    structure: 'Heart',
    s: 2,
    inputs: [
      ['Heart rate', ' bpm', 40, 160, 70],
      ['Stroke volume', ' mL', 30, 120, 70],
    ],
    result: (a, b) => (a * b) / 1000,
    unit: 'L/min',
    formula: 'Beats per minute × blood ejected per beat ÷ 1,000',
    assumption:
      'This estimates flow from one ventricle. Stroke volume is held constant when you change heart rate. In the body, shorter filling times can change stroke volume.',
    chapter: '19-4-cardiac-physiology',
  },
  {
    name: 'Alveolar ventilation',
    structure: 'Right lung',
    s: 4,
    inputs: [
      ['Respiratory rate', ' /min', 6, 32, 12],
      ['Tidal volume', ' mL', 250, 900, 500],
      ['Dead space', ' mL', 80, 220, 150],
    ],
    result: (a, b, c) => (a * (b - c)) / 1000,
    unit: 'L/min',
    formula: 'Breaths per minute × (tidal volume − dead space) ÷ 1,000',
    assumption:
      'Each breath has the same volume and a fixed fraction of the air remains outside gas exchange. The estimate omits perfusion and diffusion.',
    chapter: '22-3-the-process-of-breathing',
  },
  {
    name: 'Glomerular filtration',
    structure: 'Kidney.l',
    s: 6,
    inputs: [
      ['Filtration rate', ' mL/min', 20, 150, 120],
      ['Time', ' min', 1, 1440, 60],
    ],
    result: (a, b) => (a * b) / 1000,
    unit: 'L filtered',
    formula: 'Filtration rate × elapsed minutes ÷ 1,000',
    assumption:
      'Filtration stays constant across both kidneys. Tubules reabsorb most of this water. The volume shown is filtrate before reabsorption.',
    chapter: '25-4-physiology-of-urine-formation',
  },
];
function Simulator({ scenario, go, groups }) {
  const {
    inputs,
    name,
    unit,
    formula,
    result,
    assumption,
    structure,
    s,
    chapter,
  } = scenario;
  const init = inputs.map((x) => x[4]),
    [values, update] = useState(init);
  const value = result(...values),
    max = result(...inputs.map((x, i) => (i === 2 ? x[2] : x[3])));
  return (
    <div className="exam simulation">
      <section className="sheet">
        <h2>{name}</h2>
        {inputs.map(([label, unit, min, max], i) => (
          <Slider
            key={label}
            {...{ label, unit, min, max }}
            value={values[i]}
            onChange={(v) => update(values.map((x, k) => (k === i ? v : x)))}
          />
        ))}
        <div className="rowActions">
          <button className="secondary" onClick={() => update(init)}>
            Reset inputs
          </button>
          <button
            className="action"
            onClick={() => go(groups[s].find((x) => x.id === structure))}
          >
            Inspect anatomy <ArrowRight />
          </button>
        </div>
      </section>
      <section className="sheet">
        <div className="kicker">
          <Activity /> Calculated volume
        </div>
        <output>
          {+value.toFixed(3)} {unit}
        </output>
        <meter
          aria-label="Volume relative to slider maximum"
          value={value}
          max={max}
        />
        <small>
          0 to {+max.toFixed(3)} {unit} · slider range
        </small>
        <strong>{formula}</strong>
        <p>{assumption}</p>
        <a
          className="textlink"
          target="_blank"
          rel="noreferrer"
          href={reading + chapter}
        >
          Read in OpenStax A&amp;P 2e ↗
        </a>
      </section>
    </div>
  );
}
export function Physiology(props) {
  const [index, set] = useState(0);
  return (
    <div className="page">
      <div className="kicker">Biology labs · Quantitative models</div>
      <h1>Physiology Lab</h1>
      <p>
        Change an input to trace its effect on volume. These simplified
        exercises use illustrative numbers. Slider limits have no clinical
        meaning.
      </p>
      <div className="rowActions">
        {scenarios.map((s, i) => (
          <button
            aria-pressed={index === i}
            className={index === i ? 'action' : 'secondary'}
            key={s.name}
            onClick={() => set(i)}
          >
            {s.name}
          </button>
        ))}
      </div>
      <Simulator {...props} key={index} scenario={scenarios[index]} />
    </div>
  );
}
const pathways = [
  [
    'Cardiorespiratory anatomy',
    2,
    'Heart',
    'Trace blood from the right ventricle to the lungs. Which side receives the returning blood?',
    'The right ventricle ejects blood into the pulmonary trunk. Pulmonary arteries lead to lung capillaries. Pulmonary veins carry oxygenated blood to the left atrium.',
    '19-1-heart-anatomy',
    '/labs/physiology',
    'Calculate cardiac output',
  ],
  [
    'Renal physiology',
    6,
    'Kidney.l',
    'Identify the hilum. How does movement of fluid through the glomerulus differ from reabsorption?',
    'Filtration moves water and small solutes from capillaries into the capsule. Tubules then return water and selected solutes to the blood.',
    '25-4-physiology-of-urine-formation',
    '/labs/bioscale',
    'Follow the kidney pathway',
  ],
  [
    'Dental anatomy',
    1,
    'Upper medial incisor.r',
    'Locate the upper right central incisor. How does its biting edge differ from a molar?',
    'Incisors have a cutting edge. Molars use a broad chewing surface and cusps to crush and grind food.',
    '23-3-the-mouth-pharynx-and-esophagus',
    '/labs/dental',
    'Compare the dental arches',
  ],
  [
    'Cell biology',
    11,
    'Mitochondrion 1',
    'Explain why a folded inner membrane is useful for respiration.',
    'The folds increase the surface available for electron transport and ATP synthesis. The inner membrane separates compartments with different proton concentrations.',
    '3-2-the-cytoplasm-and-cellular-organelles',
    '/labs/cell',
    'Examine the cristae',
  ],
];
export function University({ groups, go, to }) {
  const [index, set] = useState(0);
  const [topic, s, id, task, answer, source, path, activity] = pathways[index];
  return (
    <div className="page">
      <div className="kicker">Independent study</div>
      <h1>Medical University</h1>
      <p>
        Short foundation lessons for self-study. No accredited course credit or
        official degree mappings. Clinical skills require supervised training.
      </p>
      <div className="rowActions">
        {pathways.map(([title], i) => (
          <button
            key={title}
            className={index === i ? 'action' : 'secondary'}
            aria-pressed={index === i}
            onClick={() => set(i)}
          >
            {title}
          </button>
        ))}
      </div>
      <section key={topic} className="sheet">
        <div className="kicker">{systems[s].name} · Guided lesson</div>
        <h2>{task}</h2>
        <p>{systems[s].more}</p>
        <div className="rowActions">
          <button
            className="action"
            onClick={() => go(groups[s].find((x) => x.id === id))}
          >
            Examine the model
          </button>
          <button className="secondary" onClick={() => to(path)}>
            {activity}
          </button>
        </div>
        <details>
          <summary>Check your reasoning</summary>
          <p>{answer}</p>
          <a
            className="textlink"
            target="_blank"
            rel="noreferrer"
            href={reading + source}
          >
            Source · OpenStax A&amp;P 2e ↗
          </a>
        </details>
      </section>
      <button className="textlink" onClick={() => to('/assessments')}>
        Practice 3D identification <ArrowRight />
      </button>
    </div>
  );
}
