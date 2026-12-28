import { articleSchema } from './atlas/catalog';
import { provenance } from './atlas/evidence';
import React, { useState, useEffect } from 'react';
import {
  Bookmark,
  ChevronRight,
  ChevronLeft,
  X,
  Play,
  Flame,
  PersonStanding,
  Activity,
  Focus,
  ArrowUpRight,
  Search,
  Layers,
  BookOpen,
  Video,
  ExternalLink,
  Dna,
  Plus,
  Minus,
  ShieldCheck,
  BicepsFlexed,
} from 'lucide-react';
import { systems, cellText } from './lessons';
import { inflate, shared } from './models';
import { notes } from './notes';
import { landmarks } from './labels';

export function Icon({ s }) {
  let i = s === 12 ? 9 : s;
  return i === 13 ? (
    <PersonStanding />
  ) : (
    <i
      aria-hidden="true"
      className="organ"
      style={{
        backgroundPosition:
          (i % 3) * 50 + '% ' + (Math.floor(i / 3) * 100) / 3 + '%',
      }}
    />
  );
}
export function Tool({ title, children, className = '', ...other }) {
  return (
    <button
      aria-label={title}
      title={title}
      className={'tool ' + className}
      {...other}
    >
      {children}
    </button>
  );
}
export function matches(item, q) {
  const alias =
    {
      6: 'renal urinary',
      5: 'gastrointestinal',
      3: 'brain neuron nerves',
      2: 'heart vessels circulatory',
      1: 'bone skeleton skull',
      12: 'female uterus',
      9: 'male',
      11: 'cell biology',
      13: 'skin integumentary',
    }[item.s] || '';
  const synonym =
    {
      'vertebral column': 'spine backbone',
      clavicle: 'collarbone',
      patella: 'kneecap',
      oesophagus: 'esophagus',
      'uterine tubes': 'fallopian tubes',
      cranium: 'skull',
      mandible: 'jaw',
      'suprarenal gland': 'adrenal gland',
      scapula: 'shoulder blade',
      testis: 'testicle',
      'ductus deferens': 'vas deferens',
      ulna: 'elbow',
      sternum: 'breastbone',
      'hip bone': 'pelvis',
      calcaneus: 'heel',
      femur: 'thigh bone',
      humerus: 'upper arm bone',
      heart: 'cardiac',
      'abdominal aorta': 'aortic',
      uterus: 'womb',
      brain: 'cerebral',
      'anterior cruciate ligament': 'acl',
      'gastrocnemius muscle': 'calf',
      fibula: 'calf bone',
      tibia: 'shin bone',
    }[item.name.toLowerCase()] || '';
  return q
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .every((t) =>
      (
        synonym +
        ' ' +
        item.side +
        ' ' +
        item.name +
        ' ' +
        (item.region || '') +
        ' ' +
        (item.title ? alias : '')
      )
        .toLowerCase()
        .includes(t),
    );
}
export function List({ items, go }) {
  const [limit, set] = useState(60);
  return (
    <div className="list">
      {items.slice(0, limit).map((a) => (
        <button key={a.key ?? a.s} onClick={() => go(a)}>
          <Icon s={a.s} />
          <span>
            {a.title || a.name}
            <small>
              {[
                a.side,
                a.s === 12 ? 'Female' : a.s === 9 ? 'Male' : null,
                systems[a.s].title,
              ]
                .filter(Boolean)
                .join(' · ')}
            </small>
          </span>
          <ChevronRight size={16} />
        </button>
      ))}
      {!items.length && (
        <p>No matching structures. Try another name or body region.</p>
      )}
      {items.length > limit && (
        <button className="more" onClick={() => set(limit + 60)}>
          Show more
        </button>
      )}
    </div>
  );
}
export function yt(q) {
  return (
    'https://www.youtube.com/results?search_query=' +
    encodeURIComponent(q + ' anatomy physiology lesson')
  );
}
export function Lesson({ topic, video }) {
  return (
    <div className="lesson">
      <h3>Video Lesson</h3>
      <button
        className={'poster ' + (topic.s === 0 ? 'muscle' : '')}
        onClick={() => video(topic)}
      >
        {topic.s !== 0 && <Icon s={topic.s} />}
        <span className="play">
          <Play fill="currentColor" size={19} />
        </span>
        <span className="yt">
          <svg width="20" height="14" viewBox="0 0 20 14">
            <rect width="20" height="14" fill="#f71923" rx="4" />
            <path d="M8 4l5 3-5 3" fill="#fff" />
          </svg>
          YouTube
        </span>
        <span className="posterTitle">
          {topic.s === 0 ? 'The Muscular System' : topic.video}
        </span>
      </button>
    </div>
  );
}

const articles = {};
function useArticle(part) {
  const [entry, set] = useState();
  useEffect(() => {
    let active = true;
    set(null);
    if (part && part.s !== 11) {
      const s = part.s;
      articles[s] ??= inflate('a' + s + '.bin')
        .then((r) => r.json())
        .then((a) => articleSchema.parse(a));
      articles[s]
        .then((a) => active && set([part, a[part.id]]))
        .catch(() => {
          delete articles[s];
        });
    }
    return () => {
      active = false;
    };
  }, [part]);
  return entry?.[0] === part ? entry[1] : null;
}
function context(part) {
  const name = part.name.toLowerCase();
  const pair = [
    [
      /bursae/,
      'These small fluid-filled sacs help reduce friction between tissues as the hip moves.',
    ],
    [
      /sheath/,
      'A sheath surrounds a tendon, helping it follow its path during muscle contraction. Synovial sheaths reduce friction where tendons glide through tight spaces.',
    ],
    [
      /parathyroid/,
      'A small gland behind the thyroid that releases parathyroid hormone as blood calcium falls. This hormone acts on bone and kidney and promotes activation of vitamin D.',
    ],
    [
      /nucleus pulposus/,
      'At the center of this intervertebral disc, a hydrated core spreads compressive forces outward against a surrounding ring of fibrous tissue. The letters and numbers identify the adjacent vertebrae.',
    ],
    [
      /articular capsule/,
      'The capsule encloses a synovial joint. Its tough outer layer provides stability and its inner lining produces fluid that lubricates the moving surfaces.',
    ],
    [
      /meniscotibial/,
      'This ligament anchors the edge of a meniscus to the tibia, helping keep the cartilage in position as the knee moves.',
    ],
    [
      /sacrococcygeal/,
      'A small cartilaginous joint between the sacrum and coccyx allows limited movement at the end of the vertebral column.',
    ],
    [
      /interosseous ligament/,
      'This dense connective tissue lies between adjacent bones and holds them together while allowing small adjustments during loading.',
    ],
    [
      /pulmonary vein/,
      'A pulmonary vein carries oxygenated blood from the lung back to the left atrium of the heart.',
    ],
    [
      /leaflet/,
      'A moving flap of a heart valve. Pressure differences across the valve move the leaflet to allow forward blood flow and prevent backflow.',
    ],
    [
      /intercostal arter/,
      'An artery running in the space between ribs. Its branches supply the chest wall, including intercostal muscles.',
    ],
    [
      /intrarenal arter/,
      'These vessels branch within the kidney, ultimately supplying the tiny capillary tufts where blood filtration begins.',
    ],
    [
      /interventricular artery/,
      'This part of the coronary circulation supplies heart muscle along the front of the heart and the wall separating the ventricles.',
    ],
    [
      /testicular vein/,
      'Venous drainage from the testis travels toward the renal vein on the left and the inferior vena cava on the right.',
    ],
    [
      /gluteal nerve/,
      'A motor branch of the sacral plexus that activates gluteal muscles involved in moving the hip and stabilizing the pelvis.',
    ],
    [
      /pudendal nerve/,
      'A branch of the sacral plexus that carries sensation from the perineum and motor signals to the external urethral and anal sphincters.',
    ],
    [
      /femoral cutaneous/,
      'This sensory pathway carries signals from skin on the back of the thigh toward the sacral plexus.',
    ],
    [
      /vermis|lobule|declive/,
      'A region of the folded cerebellar cortex. The cerebellum uses sensory feedback to refine movement, posture and balance.',
    ],
    [
      /sulcus|lat_fis/,
      'A groove on the folded surface of the brain. These grooves are landmarks used to distinguish neighboring ridges of cortex.',
    ],
    [
      /globus pallidus|lentiform/,
      'A deep gray matter structure associated with the basal ganglia. These circuits influence the selection and control of movement.',
    ],
    [
      /gyrus/,
      'A ridge of the cerebral cortex. The folds allow a large surface area of gray matter to fit within the skull.',
    ],
    [
      /nail plate/,
      'A hard plate of compact keratin protects the end of a digit. New material forms in the nail matrix and moves toward the tip.',
    ],
    [
      /perionyx/,
      'Soft tissue bordering the nail plate helps protect the margin where the nail meets the skin.',
    ],
    [
      /auric|eminentia/,
      'A surface landmark of the external ear. The shape of the auricle helps direct sound toward the ear canal.',
    ],
    [
      /deltoid region/,
      'The rounded surface over the shoulder joint follows the contour of the deltoid muscle.',
    ],
    [
      /gluteal region|gluteal fold/,
      'The gluteal area lies behind the pelvis. Its lower fold marks the transition to the posterior thigh.',
    ],
    [
      /scapular/,
      'This surface landmark on the upper back helps locate the shoulder blade relative to the ribs and spine.',
    ],
    [
      /arch of foot/,
      'The longitudinal arch runs from heel to forefoot. Bones, ligaments and muscle tension work together to absorb load as the foot strikes the ground.',
    ],
    [
      /parotid gland/,
      'Accessory salivary tissue lies near the main parotid gland. Saliva helps moisten food and begins the digestion of starch.',
    ],
    [
      /bursa/,
      'This small fluid-filled sac reduces friction as tendons, muscle or skin move over nearby structures.',
    ],
    [
      /fascia|septum/,
      'This sheet of connective tissue helps separate compartments and supports the structures inside them.',
    ],
    [
      /tendon|aponeurosis/,
      'Dense bundles of collagen transmit pulling forces from a contracting muscle to its attachment.',
    ],
    [
      /ligament/,
      'This band of connective tissue guides movement and limits excessive displacement at its attachments.',
    ],
    [
      /artery|arterial/,
      'This part of the arterial tree carries blood away from the heart toward smaller vessels.',
    ],
    [
      /vein|venous/,
      'This part of the venous network collects blood on its way back toward the heart.',
    ],
    [
      /lymph|node/,
      'Lymph flows through groups of nodes where immune cells sample material carried from nearby tissues.',
    ],
    [
      /bronch/,
      'This branch of the airway conducts air into and out of a particular region of the lung.',
    ],
    [
      /nerve/,
      'Nerve fibers carry electrical signals. A nerve may contain sensory fibers, motor fibers or a mixture of both.',
    ],
    [
      /fimbriae/,
      'These finger-like projections at the open end of the uterine tube help guide the released oocyte into the tube.',
    ],
    [
      /ampulla/,
      'This wider part of the uterine tube lies between the infundibulum and the narrow isthmus. It is the usual site of fertilization.',
    ],
    [
      /isthmus/,
      'The narrow uterine tube segment links the wider ampulla to the wall of the uterus.',
    ],
    [
      /infundibulum|ostium/,
      'The funnel-shaped end of the uterine tube opens into the peritoneal cavity near the ovary.',
    ],
    [
      /cervical os/,
      'The cervical canal passes between the uterus and vagina. The internal opening faces the uterine cavity and the external opening faces the vagina.',
    ],
  ];
  return (
    pair.find(([r]) => r.test(name))?.[1] ||
    [
      'This part of the musculoskeletal system contributes to the control or support of movement.',
      '',
      'This structure is part of the regional blood supply or drainage network. Follow nearby branches to see how this pathway connects to larger vessels.',
      'This is a landmark of the nervous system or its associated sensory organs. Isolate it and compare its position with nearby structures.',
      '',
      'This region of the liver participates in processing nutrients, making bile and producing proteins released into blood.',
    ][part.s] ||
    systems[part.s].more
  );
}
export function Out({ href, children }) {
  return (
    <a className="out" href={href} target="_blank" rel="noreferrer">
      {children}
      <ArrowUpRight size={16} />
    </a>
  );
}
export function Guide({
  note,
  setNote,
  s,
  part,
  close,
  back,
  groups,
  go,
  only,
  isolate,
  saved,
  save,
  video,
  tab,
  setTab,
  credits,
  sex,
}) {
  const a = systems[s],
    article = useArticle(part);
  const [q, setQ] = useState(''),
    [expanded, setExpanded] = useState(false);
  useEffect(() => {
    setExpanded(false);
    setQ('');
  }, [part, s, tab]);
  const evidence = provenance(s);
  const available = (groups[s] || []).filter(
    (x) => sex !== 'Female' || shared(x),
  );
  const popular = landmarks[s]
    .map(([id]) => available.find((a) => a.id === id))
    .filter(Boolean);
  const rows = [
    ...new Set([
      ...available.filter((a) => a.members),
      ...popular,
      ...available,
    ]),
  ].filter((a) => matches(a, q));
  const body = part && (cellText[part.name] || article?.[0] || context(part));
  const linked = (part?.members || part?.nearby || [])
    .map((i) => groups[s][i])
    .filter((a) => sex !== 'Female' || shared(a));
  const intro = part && notes[part.name];
  const paragraphs = intro && !article ? [] : body?.split('\n') || [];
  return (
    <aside className="panel guide">
      <div className="gh">
        {part && (
          <button className="back" onClick={back}>
            <ChevronLeft size={15} />
            {a.title}
          </button>
        )}
        <div className="line">
          <h2 className={part ? 'part' : ''}>{part?.name || a.title}</h2>
          <Tool
            title={saved ? 'Remove bookmark' : 'Save bookmark'}
            className={saved ? 'blue' : ''}
            onClick={save}
          >
            <Bookmark fill={saved ? 'currentColor' : 'none'} />
          </Tool>
          <Tool title="Close guide" onClick={close}>
            <X />
          </Tool>
        </div>
        {part && (
          <small>{[part.side, part.region].filter(Boolean).join(' · ')}</small>
        )}
      </div>
      <nav className="tabs">
        {['Overview', 'Structures', 'Sources', 'Notes'].map((t) => (
          <button
            className={tab === t ? 'active' : ''}
            key={t}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </nav>
      <div className="guideBody" key={tab + (part?.key ?? s)}>
        {tab === 'Notes' && (
          <>
            <h3>Personal notes</h3>
            <p>
              Saved in this browser for {part?.name || a.name}. Keep personal
              and patient details out of notes.
            </p>
            <textarea
              className="personal"
              aria-label="Personal notes"
              maxLength={3000}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <small>{note.length} / 3000</small>
          </>
        )}
        {tab === 'Overview' &&
          (!part ? (
            <>
              <p>{a.intro}</p>
              <section className="features">
                <h3>Key Functions</h3>
                {a.functions.map((f, i) => {
                  const Symbol = (
                    s === 0
                      ? [BicepsFlexed, PersonStanding, Flame]
                      : [Activity, ShieldCheck, Dna]
                  )[i];
                  return (
                    <div key={i}>
                      <i>
                        <Symbol size={18} />
                      </i>
                      {f}
                    </div>
                  );
                })}
              </section>
              <Lesson topic={a} video={video} />
              <button
                className="deeper"
                onClick={(e) => {
                  setExpanded(!expanded);
                  if (!expanded) {
                    const el = e.currentTarget;
                    requestAnimationFrame(() =>
                      el.scrollIntoView({ block: 'start', behavior: 'smooth' }),
                    );
                  }
                }}
              >
                <BookOpen size={17} />
                In-depth explanation {expanded ? <Minus /> : <Plus />}
              </button>
              {expanded && (
                <>
                  <p>{a.more}</p>
                  <p>{a.detail}</p>
                </>
              )}
            </>
          ) : (
            <>
              <button className="primary isolate" onClick={isolate}>
                {only ? <Layers /> : <Focus />}
                {only ? 'Show in system' : 'Isolate structure'}
              </button>
              {intro && <p>{intro}</p>}
              {article && expanded && <h3>Atlas entry · {article[2]}</h3>}
              {!expanded &&
                !intro &&
                article?.[2] &&
                article[2] !== part.name && (
                  <small>Related entry · {article[2]}</small>
                )}
              {!intro && !article && !cellText[part.name] && (
                <small>System context</small>
              )}
              {paragraphs
                .slice(0, expanded ? undefined : intro ? 0 : 3)
                .map((p, i) =>
                  p.length < 55 && !/[.!?]$/.test(p) ? (
                    <h3 key={i}>{p}</h3>
                  ) : (
                    <p key={i}>{p}</p>
                  ),
                )}
              {paragraphs.length > (intro ? 0 : 3) && (
                <button className="back" onClick={() => setExpanded(!expanded)}>
                  {expanded ? 'Show less' : 'Read full entry'}
                  <ChevronRight size={16} />
                </button>
              )}
              {linked.length > 0 && (
                <section className="related">
                  <h3>
                    {part.members
                      ? 'Parts of this model'
                      : 'Estimated proximity only'}
                  </h3>
                  <List items={linked.slice(0, 8)} go={go} />
                </section>
              )}
              <Out href={yt(part.name)}>
                <Video />
                Find a video on YouTube
              </Out>
              <Lesson topic={a} video={video} />
            </>
          ))}
        {tab === 'Structures' && (
          <>
            <label className="filter">
              <Search size={16} />
              <input
                placeholder="Find a structure"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </label>
            <small>{rows.length} structures · Select to isolate</small>
            <List items={rows} go={go} />
          </>
        )}
        {tab === 'Sources' && (
          <>
            <section className="evidence">
              <h3>{evidence.label}</h3>
              <span>{part?.review || 'Unreviewed'}</span>
              <p>
                {evidence.version} · {evidence.rights}
              </p>
              {part && <code>{part.key}</code>}
              <p>{evidence.limit}</p>
              <Out href={evidence.url}>Publisher and reference</Out>
            </section>
            <h3>Reading</h3>
            {article?.[1] && (
              <Out href={article[1]}>Wikipedia · {article[2]}</Out>
            )}
            {part && (
              <Out
                href={
                  'https://pubmed.ncbi.nlm.nih.gov/?term=' +
                  encodeURIComponent(part.name + ' anatomy')
                }
              >
                Research on PubMed
              </Out>
            )}
            <Out href={a.source}>OpenStax · Anatomy and Physiology 2e</Out>
            <Out
              href={
                a.id
                  ? 'https://www.youtube.com/watch?v=' + a.id
                  : yt(a.video + ' Crash Course')
              }
            >
              YouTube · {a.video}
            </Out>
            <h3>Model & content</h3>
            <p>
              {s === 12
                ? 'Human Reference Atlas, female reproductive meshes.'
                : s === 11
                  ? 'Original schematic cell. Organelles are enlarged for visibility.'
                  : 'Z-Anatomy and BodyParts3D. Some coverings are hidden for clarity. Select a structure to study it separately.'}{' '}
              {sex === 'Female' && s !== 12 && s !== 11
                ? 'Shared anatomy retains the same base proportions.'
                : ''}
            </p>
            <button className="back" onClick={credits}>
              Credits and licenses <ExternalLink size={15} />
            </button>
            <p className="note">
              Educational reference only. This atlas is selective and has not
              been clinically reviewed.
            </p>
          </>
        )}
      </div>
    </aside>
  );
}
