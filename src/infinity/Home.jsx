import { useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  ChevronLeft,
  Rotate3d,
  ScanLine,
  Layers,
  Atom,
  Microscope,
  Activity,
  GraduationCap,
  Clock3,
  Orbit,
  ChartNoAxesColumn,
} from 'lucide-react';
import Viewer from '../Viewer';
import { Icon, Tool } from '../Guide';
import { initial } from '../studio/scene';
import { systems } from '../lessons';
import { coverage } from '../atlas/manifest.json';
export const atlasStats = {
  meshes: coverage.reduce((n, g) => n + g.meshes, 0),
  linked: coverage.reduce((n, g) => n + g.linked, 0),
};
const empty = [];
export const labList = [
  ['cell', 'Cell Lab', 'Explore organelles in a cutaway cell.', 11],
  [
    'histology',
    'Histology Lab',
    'Examine two microscopy specimens.',
    Microscope,
  ],
  [
    'skin',
    'Skin, hair and nails',
    'Inspect external surfaces and study skin layers.',
    13,
  ],
  [
    'embryology',
    'Embryology Lab',
    'Trace development in a reading timeline.',
    11,
  ],
  [
    'pathology',
    'Pathology Lab',
    'Compare three disease mechanisms in short readings.',
    Activity,
  ],
  [
    'radiology',
    'Radiology Lab',
    'Navigate an MRI brain template in three planes.',
    3,
  ],
  [
    'references',
    'Reference anatomy',
    'Compare female and male hearts and left kidneys.',
    2,
  ],
  [
    'molecular',
    'Molecular Lab',
    'Rotate experimental protein, DNA and RNA structures.',
    Atom,
  ],
  ['dental', 'Dental Lab', 'Inspect 28 permanent tooth surfaces.', 1],
  [
    'bioscale',
    'BioScale Navigator',
    'Follow connections across scales.',
    Orbit,
  ],
  [
    'physiology',
    'Physiology Lab',
    'Model flow, breathing and filtration.',
    Activity,
  ],
];
export function LabLinks({ to, limit }) {
  return (
    <div className="labLinks">
      {labList.slice(0, limit).map(([url, title, copy, I]) => (
        <button key={url} onClick={() => to('/labs/' + url)}>
          <span className="labArt">
            {typeof I === 'number' ? <Icon s={I} /> : <I />}
          </span>
          <span>
            <strong>{title}</strong>
            <small>{copy}</small>
          </span>
          <ChevronRight size={16} />
        </button>
      ))}
    </div>
  );
}
export function Recents({ items, go }) {
  return (
    <div className="recents">
      {items.map((a) => (
        <button key={a.key || a.s} onClick={() => go(a)}>
          <Icon s={a.s} />
          <span>
            {a.name}
            {a.side ? ' · ' + a.side : ''}
            <small>{a.key ? systems[a.s].name : 'System'}</small>
          </span>
          <ArrowUpRight size={16} />
        </button>
      ))}
    </div>
  );
}
const featured = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13];
const regions = [
  'Head',
  'Neck',
  'Thorax',
  'Abdomen',
  'Pelvis',
  'Upper limb',
  'Lower limb',
  'Hand',
  'Foot',
  'Back',
  'Trunk',
];
const regionIcons = [1, 8, 4, 5, 6, 0, 10, 1, 1, 0, 4];
const scales = [
  'Body',
  'System',
  'Organ',
  'Tissue',
  'Cell',
  'Organelle',
  'Molecule',
];
export default function Home({ groups, go, to, whole, browse, items, show }) {
  const controls = useRef(),
    [section, setSection] = useState(0),
    [page, turn] = useState(0),
    [wide, toggle] = useState(false);
  const list = [featured, regions, scales][section];
  const cards = Array.from(
    { length: 6 },
    (_, i) => list[(page + i) % list.length],
  );
  const explore = (x) => {
    if (section === 0) go(systems[x]);
    if (section === 1) browse(x);
    if (section === 2)
      [
        whole,
        () => go(systems[6]),
        () => go(groups[6].find((a) => a.id === 'Kidney.l')),
        () => to('/labs/histology'),
        () => to('/labs/cell'),
        () => go(groups[11].find((a) => a.id === 'Mitochondrion 1')),
        () => to('/labs/molecular'),
      ][scales.indexOf(x)]();
  };
  return (
    <div className="discovery">
      <section className="hero">
        <div className="orbits" aria-hidden="true">
          <i />
          <i />
        </div>
        <div className="heroText">
          <div className="eyebrow">
            <span className="statusDot" /> Interactive 3D atlas
          </div>
          <h1>
            Explore the
            <br />
            <em>human body.</em>
          </h1>
          <p>
            Rotate, dissect and compare anatomy in 3D, from whole body systems
            to individual cells.
          </p>
          <div className="heroActions">
            <button className="action" onClick={() => go(systems[0])}>
              Open explorer <ArrowRight />
            </button>
            {items.length ? (
              <button className="secondary" onClick={() => go(items[0])}>
                <Clock3 />
                Continue studying
              </button>
            ) : (
              <button className="secondary" onClick={whole}>
                <Layers />
                Whole body
              </button>
            )}
          </div>
        </div>
        <div className="preview3d">
          <Viewer
            controls={controls}
            system={0}
            portrait={!wide}
            mode="rotate"
            sex="Male"
            display={initial}
            layers={empty}
            labels
            choose={(item) => {
              if (item) go(item);
            }}
          />
          <div className="spinHelp">
            <Rotate3d />
            Drag to rotate
          </div>
          <Tool
            title={wide ? 'Upper body preview' : 'Full body preview'}
            onClick={() => toggle(!wide)}
          >
            <ScanLine />
          </Tool>
        </div>
      </section>
      <section className="discoverList">
        <div className="titleRow">
          <h2>Explore anatomy</h2>
          <div className="segment">
            {['Systems', 'Regions', 'Biological scales'].map((name, i) => (
              <button
                key={name}
                aria-pressed={section === i}
                onClick={() => {
                  setSection(i);
                  turn(0);
                }}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="turn">
            {list.length > 6 && (
              <>
                <Tool
                  title="Previous categories"
                  onClick={() => turn((page + list.length - 3) % list.length)}
                >
                  <ChevronLeft />
                </Tool>
                <Tool
                  title="Next categories"
                  onClick={() => turn((page + 3) % list.length)}
                >
                  <ChevronRight />
                </Tool>
              </>
            )}
          </div>
        </div>
        <div className="anatomyTiles">
          {cards.map((x) => {
            const n =
              section === 0
                ? x
                : section === 1
                  ? regionIcons[regions.indexOf(x)]
                  : [13, 6, 2, 4, 11, 11, 11][scales.indexOf(x)];
            const count =
              section === 0
                ? coverage[n].meshes
                : groups
                    .flat()
                    .filter(
                      (a) =>
                        a.region
                          ?.replace(/^(Right|Left) /, '')
                          .toLowerCase() === x.toLowerCase(),
                    ).length;
            return (
              <button key={x} onClick={() => explore(x)}>
                <ArrowUpRight size={16} />
                {section === 2 && x === 'Molecule' ? (
                  <Atom />
                ) : section === 2 && x === 'Tissue' ? (
                  <Microscope />
                ) : (
                  <Icon s={n} />
                )}
                <strong>
                  {section === 0
                    ? systems[n].name +
                      (n === 12 ? ' · F' : n === 9 ? ' · M' : '')
                    : x}
                </strong>
                <small>
                  {section === 2
                    ? [
                        'Overview',
                        'Urinary',
                        'Kidney',
                        'Mouse kidney',
                        'Schematic',
                        'Mitochondrion',
                        'PDB records',
                      ][scales.indexOf(x)]
                    : count + ' meshes'}
                </small>
              </button>
            );
          })}
        </div>
      </section>
      {items.length > 0 && (
        <section>
          <div className="titleRow">
            <h2>Recently studied</h2>
            <button className="textlink" onClick={() => to('/workspace')}>
              My workspace <ArrowRight size={16} />
            </button>
          </div>
          <Recents items={items.slice(0, 3)} go={go} />
        </section>
      )}
      <section>
        <div className="titleRow">
          <h2>Biology labs</h2>
          <button className="textlink" onClick={() => to('/labs')}>
            View all labs <ArrowRight size={16} />
          </button>
        </div>
        <LabLinks to={to} limit={3} />
      </section>
      <section className="homeMore">
        <button onClick={() => to('/university')}>
          <GraduationCap />
          <span>
            Medical University<small>Follow an anatomy study pathway</small>
          </span>
          <ArrowRight />
        </button>
        <button onClick={() => to('/coverage')}>
          <ChartNoAxesColumn />
          <span>
            Scientific coverage
            <small>
              {atlasStats.meshes.toLocaleString('en-US')} meshes ·{' '}
              {atlasStats.linked.toLocaleString('en-US')} linked entries
            </small>
          </span>
          <ArrowRight />
        </button>
      </section>
    </div>
  );
}
