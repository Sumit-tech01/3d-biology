import {
  ArrowUpRight,
  ChevronRight,
  X,
  ChevronLeft,
  Microscope as SlideIcon,
} from 'lucide-react';
import { toothCode, type RecordRef } from '../atlas/catalog';
import { specimens, type Slide } from './specimens';
import './labs.css';
import { cellText } from '../lessons.js';
import { pathways, type Progress } from './pathways';
import type { Molecule } from './molecules';
type Topic = 'Cell' | 'BioScale' | 'Microscope' | 'Dental';
type Props = {
  topic: Topic;
  progress: Progress;
  track: (p: Progress) => void;
  molecular: (id: Molecule) => void;
  set: (t: Topic) => void;
  groups: RecordRef[][];
  system: number;
  part: RecordRef | null;
  view: (s: number, id?: string) => void;
  inspect: (id: Slide) => void;
  guide: () => void;
  close: () => void;
};
const text = 'https://openstax.org/books/anatomy-and-physiology-2e/pages/';
function BioScale({ view, inspect, progress, track, molecular }: Props) {
  const { step, path } = progress;
  const { title, steps, chapter } = pathways[path];
  const active = steps[step];
  function move(index: number, route = path) {
    const target = pathways[route].steps[index];
    track({ path: route, step: index });
    if (target.slide) inspect(target.slide);
    else if (target.molecule) molecular(target.molecule);
    else if (target.s !== undefined) view(target.s, target.id);
  }
  return (
    <>
      <label className="pathName">
        BioScale Navigator
        <select
          value={path}
          aria-label="Biological pathway"
          onChange={(e) => move(1, +e.target.value)}
        >
          {pathways.map((route, i) => (
            <option value={i} key={route.title}>
              {route.title}
            </option>
          ))}
        </select>
      </label>
      <div className="pathNote" aria-live="polite">
        <small>
          {title} › {active.level}
        </small>
        <h3>{active.label}</h3>
        <p>{active.description}</p>
        {active.s === undefined && (
          <small>The 3D view retains the previous model.</small>
        )}
        <a
          className="labLink"
          href={text + chapter}
          target="_blank"
          rel="noreferrer"
        >
          OpenStax · {title} <ArrowUpRight size={14} />
        </a>
      </div>
      <div className="scalePath">
        {steps.map((x, i) => (
          <button
            key={x.label}
            aria-pressed={i === step}
            onClick={() => move(i)}
          >
            <b>{i + 1}</b>
            <span>
              <small>{x.level}</small>
              {x.label}
            </span>
            {x.slide ? <SlideIcon size={15} /> : <ChevronRight size={15} />}
          </button>
        ))}
      </div>
      <p>
        Views use separate sources. Tissue and cell readings have no matching
        microscopic model unless explicitly identified.
      </p>
      <a
        className="labLink"
        href={text + '24-2-carbohydrate-metabolism'}
        target="_blank"
        rel="noreferrer"
      >
        OpenStax · Cellular respiration <ArrowUpRight size={14} />
      </a>
    </>
  );
}
function Cell({ groups, part, view, guide, molecular }: Props) {
  const entries = new Map<string, RecordRef>();
  for (const item of groups[11])
    if (!entries.has(item.name)) entries.set(item.name, item);
  return (
    <>
      <h3>Human cell</h3>
      <p>
        This cutaway is an educational schematic. The sizes, colors and counts
        of organelles are illustrative.
      </p>
      {part?.s === 11 && (
        <div className="tooth">
          <strong>{part.name}</strong>
          <p>{cellText[part.name as keyof typeof cellText]}</p>
          <button className="labLink" onClick={guide}>
            Read cell guide
          </button>
        </div>
      )}
      <details className="pathNote">
        <summary>Compare specialized cells</summary>
        <p>Reading only. The cutaway stays generic.</p>
        {[
          [
            'Neuron',
            'Dendrites receive many inputs. An axon transmits signals toward other cells.',
            '12-2-nervous-tissue',
          ],
          [
            'Erythrocyte',
            'A mature human red cell lacks a nucleus and transports oxygen using hemoglobin.',
            '18-3-erythrocytes',
          ],
          [
            'Neutrophil',
            'A mobile white blood cell with a multilobed nucleus can engulf foreign particles.',
            '18-4-leukocytes-and-platelets',
          ],
          [
            'Cardiomyocyte',
            'Branched contractile cells communicate through intercalated discs.',
            '19-2-cardiac-muscle-and-electrical-activity',
          ],
          [
            'Keratinocyte',
            'These epithelial cells form much of the protective epidermis.',
            '5-1-layers-of-the-skin',
          ],
          [
            'Hepatocyte',
            'These liver cells process nutrients and produce bile.',
            '23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder',
          ],
          [
            'Stem cell',
            'Self-renewal maintains a stem cell pool while descendants can differentiate.',
            '3-6-cellular-differentiation',
          ],
          [
            'Sperm cell',
            'A flagellum provides propulsion and the head contains a haploid nucleus.',
            '27-1-anatomy-and-physiology-of-the-male-reproductive-system',
          ],
        ].map(([title, copy, source]) => (
          <section key={title}>
            <a
              className="labLink"
              href={text + source}
              target="_blank"
              rel="noreferrer"
            >
              {title} <ArrowUpRight size={13} />
            </a>
            <p>{copy}</p>
          </section>
        ))}
        <button className="labLink" onClick={() => molecular('4HHB')}>
          View hemoglobin in 3D
        </button>
      </details>
      <button className="labLink" onClick={() => view(11)}>
        Show complete cell
      </button>
      <div className="scalePath">
        {[...entries.values()].map((item, i) => (
          <button
            key={item.key}
            aria-pressed={part?.name === item.name}
            onClick={() => view(11, item.id)}
          >
            <b>{i + 1}</b>
            <span>{item.name}</span>
            <ChevronRight size={16} />
          </button>
        ))}
      </div>
      <a
        className="labLink"
        href={text + '3-2-the-cytoplasm-and-cellular-organelles'}
        target="_blank"
        rel="noreferrer"
      >
        OpenStax · Cellular organelles <ArrowUpRight size={15} />
      </a>
    </>
  );
}
function Dental({ groups, part, view, guide }: Props) {
  const teeth = new Map(groups[1].map((x) => [toothCode(x.id), x]));
  const active = part && toothCode(part.id);
  return (
    <>
      <h3>Permanent dentition</h3>
      <p>
        Choose a tooth to rotate its outer surface. The diagram faces the
        patient.
      </p>
      <div className="archNames">
        <span>Patient right</span>
        <span>Patient left</span>
      </div>
      {[
        [1, 2],
        [4, 3],
      ].map(([a, b], i) => (
        <div className="arch" key={a}>
          <div>{i ? 'Mandible · Lower' : 'Maxilla · Upper'}</div>
          {[a, b].map((q) => (
            <div className="quadrant" key={q}>
              {(q === a ? [7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7]).map(
                (t) => {
                  const code = String(q) + t,
                    item = teeth.get(code);
                  if (!item) return null;
                  return (
                    <button
                      key={code}
                      title={item.side + ' · ' + item.name}
                      aria-label={'FDI ' + code}
                      aria-pressed={code === active}
                      onClick={() => view(1, item.id)}
                    >
                      {code}
                    </button>
                  );
                },
              )}
            </div>
          ))}
        </div>
      ))}
      {active && part && (
        <div className="tooth">
          <small>
            FDI {active} · {part.side}
          </small>
          <h3>{part.name}</h3>
          <p>
            {Number(active[1]) <= 2
              ? 'Incisors cut food with a narrow edge.'
              : active[1] === '3'
                ? 'Canines have a pointed cusp that helps tear food.'
                : Number(active[1]) <= 5
                  ? 'Premolars use cusps to crush food.'
                  : 'Molars have a broad chewing surface for grinding food.'}
          </p>
          <button className="labLink" onClick={guide}>
            Open tooth guide
            <ChevronRight size={14} />
          </button>
        </div>
      )}
      <p>
        FDI notation uses a quadrant and a position counted from the midline.
        Mapping from atlas labels awaits dental review. Primary teeth, third
        molars and internal tissues are absent.
      </p>
      <a
        className="labLink"
        href={text + '23-3-the-mouth-pharynx-and-esophagus'}
        target="_blank"
        rel="noreferrer"
      >
        OpenStax · Teeth and digestion
        <ArrowUpRight size={15} />
      </a>
    </>
  );
}
export function Labs(props: Props) {
  const { topic, set, guide, close, inspect } = props;
  return (
    <aside className="panel guide labs" aria-label="Learning labs">
      <div className="gh">
        <button className="back" onClick={guide}>
          <ChevronLeft size={15} />
          Study guide
        </button>
        <div className="line">
          <h2>Learning labs</h2>
          <button className="tool" aria-label="Close labs" onClick={close}>
            <X />
          </button>
        </div>
      </div>
      <nav className="tabs">
        {(['BioScale', 'Microscope', 'Dental', 'Cell'] as const).map((t) => (
          <button
            key={t}
            aria-pressed={t === topic}
            className={t === topic ? 'active' : ''}
            onClick={() => set(t)}
          >
            {t}
          </button>
        ))}
      </nav>
      <div className="guideBody" key={topic}>
        {topic === 'Cell' ? (
          <Cell {...props} />
        ) : topic === 'BioScale' ? (
          <BioScale {...props} />
        ) : topic === 'Dental' ? (
          <Dental {...props} />
        ) : (
          <>
            <h3>Reference specimens</h3>
            <p>
              Inspect the original intensity data. Each specimen loads only when
              opened.
            </p>
            {(['renal', 'division'] as const).map((id) => (
              <button
                key={id}
                className="slideChoice"
                onClick={() => inspect(id)}
              >
                <SlideIcon />
                <span>
                  {specimens[id].name}
                  <small>
                    {id === 'renal'
                      ? '16 planes · 3 emission bands'
                      : 'Single plane · Grayscale'}
                  </small>
                </span>
                <ChevronRight size={16} />
              </button>
            ))}
            <p>
              Both samples are CC0. These are selected fields of view with no
              diagnostic annotations.
            </p>
          </>
        )}
        <small>Lesson status · Unreviewed</small>
      </div>
    </aside>
  );
}
