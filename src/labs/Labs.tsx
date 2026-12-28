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
type Topic = 'Cell' | 'BioScale' | 'Microscope' | 'Dental';
type Props = {
  topic: Topic;
  set: (t: Topic) => void;
  groups: RecordRef[][];
  system: number;
  part: RecordRef | null;
  view: (s: number, id?: string) => void;
  inspect: (id: Slide) => void;
  guide: () => void;
  close: () => void;
};
const steps = [
  { level: 'Whole body', label: 'Human surface regions', s: 13 },
  { level: 'System', label: 'Urinary system', s: 6 },
  { level: 'Organ', label: 'Left kidney', s: 6, id: 'Kidney.l' },
  { level: 'Comparative tissue', label: 'Mouse kidney slide', slide: 'renal' },
  { level: 'Cell', label: 'Generic cell cutaway', s: 11 },
  { level: 'Organelle', label: 'Mitochondrion', s: 11, id: 'Mitochondrion 1' },
] as const;
const text = 'https://openstax.org/books/anatomy-and-physiology-2e/pages/';
function BioScale({ system, part, view, inspect }: Props) {
  return (
    <>
      <h3>From body to organelle</h3>
      <p>
        Explore the urinary system. The tissue step switches species. The cell
        diagram is a separate teaching model.
      </p>
      <div className="scalePath">
        {steps.map((step, i) => {
          const slide = 'slide' in step,
            id = 'id' in step ? step.id : undefined;
          return (
            <button
              aria-pressed={!slide && system === step.s && part?.id === id}
              key={step.label}
              onClick={() => (slide ? inspect(step.slide) : view(step.s, id))}
            >
              <b>{i + 1}</b>
              <span>
                <small>{step.level}</small>
                {step.label}
              </span>
              {slide ? <SlideIcon size={16} /> : <ChevronRight size={16} />}
            </button>
          );
        })}
      </div>
      <h3>Why mitochondria?</h3>
      <p>
        Renal tubule cells use ATP to pump sodium across the cell membrane.
        Mitochondria supply much of this ATP through oxidative phosphorylation.
      </p>
      <a
        className="labLink"
        href={text + '25-6-tubular-reabsorption'}
        target="_blank"
        rel="noreferrer"
      >
        OpenStax · Tubular reabsorption
        <ArrowUpRight size={15} />
      </a>
      <a
        className="labLink"
        href={text + '24-2-carbohydrate-metabolism'}
        target="_blank"
        rel="noreferrer"
      >
        OpenStax · Cellular respiration
        <ArrowUpRight size={15} />
      </a>
    </>
  );
}
function Cell({ groups, part, view, guide }: Props) {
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
