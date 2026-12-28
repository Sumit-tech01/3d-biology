import React, { useState, useRef, useEffect } from 'react';
import { actionSchema } from './infinity/commands';
import { createRoot } from 'react-dom/client';
import {
  Mars,
  Venus,
  Rotate3d,
  RotateCcw,
  Hand,
  Minus,
  Plus,
  Maximize,
  Minimize,
  Tags,
  Scissors,
  PanelLeftOpen,
  ArrowUpRight,
  PanelRightOpen,
  Info,
  X,
} from 'lucide-react';
import '@fontsource-variable/inter';
import './style.css';
import { systems } from './lessons';
import { loadCatalog, shared } from './models';
import Viewer from './Viewer';
import { Guide, Tool } from './Guide';
import Dialogs, { Dialog } from './Dialogs';
import { Labs } from './labs/Labs';
import { Microscope } from './labs/Microscope';

import { Studio } from './studio/Studio';
import { initial, resolveScene, standalone } from './studio/scene';
import { migrate, systemKey, systemIds } from './atlas/catalog';
import './workspace.css';
import { Shell, href, locationPath } from './infinity/Shell';
import Home from './infinity/Home';
import { Toolbar, Resize, SystemTree } from './infinity/Explorer';
import { readProfile, writeProfile, keyFor } from './infinity/store';
import './infinity/design.css';
import './infinity/bench.css';
const Pages = React.lazy(() => import('./infinity/Pages'));
const Compare = React.lazy(() => import('./infinity/Compare'));
const labRoutes = {
  '/labs/cell': 'Cell',
  '/labs/bioscale': 'BioScale',
  '/labs/histology': 'Microscope',
  '/labs/dental': 'Dental',
};
const small = () => matchMedia('(max-width: 960px)').matches;
function App({ groups }) {
  const [lab, setLab] = useState(null),
    [slide, inspect] = useState(null);
  const [path, route] = useState(locationPath),
    [multi, setMulti] = useState(false),
    [region, setRegion] = useState(''),
    [openNotes, notebookTab] = useState(false);
  const [profile, put] = useState(readProfile),
    [warning, warn] = useState('');
  const [lw, resizeL] = useState(252),
    [rw, resizeR] = useState(325);
  const [stack, historyStack] = useState({ past: [], future: [] });
  const [progress, track] = useState({ path: 0, step: 1 });
  const [molecule, selectMolecule] = useState('4HHB');
  const [comparison, compare] = useState(null);
  const work = ['/explorer', '/dissection', ...Object.keys(labRoutes)].includes(
    path,
  );
  const lookup = React.useMemo(
    () => new Map([...systems, ...groups.flat()].map((x) => [keyFor(x), x])),
    [groups],
  );
  const items = profile.recent.map((r) => lookup.get(r.key)).filter(Boolean);
  function patch(values) {
    put((prev) => ({ ...prev, ...values }));
  }
  useEffect(() => {
    try {
      writeProfile(profile);
    } catch {
      warn(
        'Browser storage unavailable. Study changes will last until reload.',
      );
    }
  }, [profile]);
  function record(a) {
    const key = keyFor(a);
    put((prev) => ({
      ...prev,
      recent: [
        { key, at: Date.now() },
        ...prev.recent.filter((r) => r.key !== key),
      ].slice(0, 25),
    }));
  }
  function visit(next) {
    if (locationPath() !== next) window.history.pushState({}, '', href(next));
    route(next);
    show(null);
    inspect(null);
    setFull(false);
    document.querySelector('.content')?.scrollTo(0, 0);
  }
  function to(next) {
    visit(next);
    setLab(labRoutes[next] || null);
    setStudio(next === '/dissection');
    notebookTab(false);
    if (next === '/labs/cell') loadModel(systems[11]);
    if (next === '/labs/dental' && !part?.id?.includes('incisor'))
      loadModel(groups[1].find((a) => a.id === 'Upper medial incisor.r'));
    if (next === '/labs/bioscale' && path !== '/labs/molecular') {
      track({ path: 0, step: 1 });
      loadModel(systems[6]);
    }
    if (labRoutes[next] || next === '/dissection') {
      setRight(true);
      if (small()) setLeft(false);
    }
    if (next === '/explorer') {
      setRight(!small());
      setLeft(!small());
    }
    if (next === '/compare') compare(snapshot());
  }
  const navigateTo = useRef(to);
  navigateTo.current = to;
  useEffect(() => {
    const navigate = () => navigateTo.current(locationPath());
    window.addEventListener('popstate', navigate);
    if (path !== '/') navigate();
    return () => window.removeEventListener('popstate', navigate);
  }, []);
  function openLab(topic) {
    to(Object.keys(labRoutes).find((x) => labRoutes[x] === topic) || '/labs');
  }
  function study(s, id) {
    loadModel(id ? groups[s].find((a) => a.id === id) : systems[s]);
    setRight(true);
  }
  function snapshot() {
    return {
      version: 1,
      title: (part?.name || systems[system].name).slice(0, 70),
      note: '',
      sex,
      part: part?.key ?? null,
      only: !!only,
      labels,
      system: systemIds[system],
      layers: layers.map((s) => systemIds[s]),
      display,
      camera: controls.current?.snapshot() || [1, 0, 0, 0, 0],
    };
  }
  function remember() {
    const scene = snapshot();
    historyStack((h) => ({ past: [...h.past.slice(-29), scene], future: [] }));
  }
  function apply(data) {
    const r = resolveScene(data, groups);
    if (data.sex === 'Female' && r.part && !shared(r.part))
      throw Error('Incompatible part');
    setSystem(r.system);
    setSex(data.sex);
    setLayers(r.layers);
    setLabels(data.labels);
    setPart(r.part);
    setOnly(data.only ? r.part : null);
    setTab('Overview');
    updateDisplay(r.scene.display);
    restore([...data.camera]);
  }
  function step(delta) {
    const from = delta < 0 ? 'past' : 'future',
      other = delta < 0 ? 'future' : 'past';
    const dest = stack[from].at(-1);
    if (!dest) return;
    historyStack({
      [from]: stack[from].slice(0, -1),
      [other]: [...stack[other], snapshot()],
    });
    apply(dest);
  }
  function change(next) {
    remember();
    updateDisplay(next);
  }
  const [display, updateDisplay] = useState(initial),
    [studio, setStudio] = useState(false),
    [restoreCamera, restore] = useState(null);
  function clearScene() {
    setMulti(false);
    updateDisplay({ ...initial, quality: display.quality });
    restore(null);
  }

  const [system, setSystem] = useState(0),
    [layers, setLayers] = useState([]),
    [sex, setSex] = useState('Male');
  const [part, setPart] = useState(null),
    [only, setOnly] = useState(null),
    [tab, setTab] = useState('Overview');
  const [left, setLeft] = useState(() => !small()),
    [right, setRight] = useState(() => !small()),
    [mode, setMode] = useState('rotate'),
    [labels, setLabels] = useState(true),
    [full, setFull] = useState(false);
  const [modal, show] = useState(null);
  const [saved, setSaved] = useState(() => {
    try {
      return migrate(
        JSON.parse(localStorage.getItem('anatomia-saved')),
        groups,
      );
    } catch {
      return [];
    }
  });
  const controls = useRef();
  useEffect(() => {
    const m = matchMedia('(max-width: 960px)');
    const change = () => {
      setLeft(!small());
      setRight(!small());
    };
    m.addEventListener('change', change);
    return () => m.removeEventListener('change', change);
  }, []);
  useEffect(() => {
    function key(e) {
      if (modal || slide) return;
      if (e.key === 'Escape') {
        setFull(false);
        if (small()) {
          setRight(false);
          setLeft(false);
        }
      }
      if (
        (e.key === '/' ||
          ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)
      ) {
        e.preventDefault();
        show('Search');
      }
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [modal, slide]);
  function choose(a, focus = false) {
    setTab('Overview');
    setPart(a);
    setOnly(focus ? a : null);
    if (a) {
      setRight(true);
      if (small()) setLeft(false);
      if (full) setFull(false);
    }
  }
  function pick(a, focus = false) {
    if (a) record(a);
    if (multi && a && !only) {
      const keys = new Set(display.marks);
      if (part && !keys.size) keys.add(part.key);
      if (keys.has(a.key)) keys.delete(a.key);
      else if (keys.size < 100) keys.add(a.key);
      change({
        ...display,
        marks: [...keys],
        ghost: keys.size ? display.ghost : false,
      });
      choose(lookup.get([...keys].at(-1)) || null);
    } else {
      remember();
      if (display.marks.length || display.ghost)
        updateDisplay({ ...display, marks: [], ghost: false });
      choose(a, focus);
    }
  }
  function loadModel(a) {
    if (!a) return;
    if (work) remember();
    clearScene();
    record(a);
    show(null);
    if (a.s === 12) setSex('Female');
    if (a.s === 9 || !shared(a)) setSex('Male');
    setSystem(a.s);
    setLayers([]);
    choose(a.key ? a : null, true);
    setRight(!small() || !!a.key || studio);
    if (small()) setLeft(false);
  }
  function go(a) {
    if (!a) return;
    if (!studio || modal) {
      visit('/explorer');
      setLab(null);
      setStudio(false);
    }
    loadModel(a);
  }
  function whole() {
    go(systems[2]);
    setLayers([1, 4, 5, 6, 13]);
    setLabels(true);
  }
  function hide() {
    const keys = display.marks.length
      ? display.marks
      : [part?.key].filter(Boolean);
    const hidden = [...new Set([...display.hidden, ...keys])];
    if (hidden.length > 300)
      return warn('Restore a hidden structure before hiding more.');
    change({ ...display, hidden, marks: [], ghost: false });
    choose(null);
    setMulti(false);
  }
  function switchSex(next) {
    if (sex === next) return;
    remember();
    clearScene();
    setSex(next);
    setLayers([]);
    choose(null);
    if (system === 9 || system === 12) setSystem(next === 'Male' ? 9 : 12);
  }
  const list = [0, 1, 2, 3, 4, 5, 6, 7, 8, sex === 'Male' ? 9 : 12, 10, 13, 11];
  const s = part?.s ?? system;
  const bookmark = part?.key ?? systemKey(system);
  const marked = saved.includes(bookmark);
  function save() {
    const next = marked
      ? saved.filter((x) => x !== bookmark)
      : [bookmark, ...saved];
    setSaved(next);
    try {
      localStorage.setItem('anatomia-saved', JSON.stringify(next));
    } catch {
      alert(
        'This change will last until reload because browser storage is unavailable.',
      );
    }
  }
  const separate = (n) => standalone(n) || standalone(system);
  function overlay(n) {
    if (separate(n)) {
      go(systems[n]);
      return;
    }
    if (n === system && !layers.length) return go(systems[n]);
    remember();
    const removed = new Set(groups[n].map((r) => r.key));
    const alphas = { ...display.alphas };
    delete alphas[n];
    updateDisplay({
      ...display,
      alphas,
      marks: [],
      ghost: false,
      hidden: display.hidden.filter((k) => !removed.has(k)),
    });
    restore(null);
    choose(null);
    if (n === system) {
      if (layers.length) {
        setSystem(layers[0]);
        setLayers(layers.slice(1));
      } else go(systems[n]);
    } else
      setLayers(
        layers.includes(n) ? layers.filter((i) => i !== n) : [...layers, n],
      );
  }
  function isolate() {
    remember();
    clearScene();
    if (only) {
      setOnly(null);
      if (small()) setRight(false);
    } else {
      if (s !== system) {
        setSystem(s);
        setLayers([]);
      }
      setOnly(part);
      if (small()) setRight(false);
    }
  }
  function openStudio(notes = false) {
    visit('/dissection');
    notebookTab(notes === true);
    setLab(null);
    setRight(true);
    setFull(false);
    setStudio(true);
    if (small()) setLeft(false);
  }
  const tools = (
    <Studio
      key={String(openNotes)}
      openNotes={openNotes}
      isolate={isolate}
      {...{ groups, part, display, change }}
      only={!!only}
      label={part?.name ?? systems[system].name}
      close={() => {
        to('/explorer');
        setRight(false);
      }}
      guide={() => {
        to('/explorer');
        setRight(true);
      }}
      preset={(key) => controls.current?.preset(key)}
      hide={hide}
      save={() => ({ ...snapshot(), camera: controls.current?.snapshot() })}
      restore={(data) => {
        remember();
        apply(data);
      }}
    />
  );
  const guide = (
    <Guide
      note={profile.notes[bookmark] || ''}
      setNote={(v) => patch({ notes: { ...profile.notes, [bookmark]: v } })}
      {...{ s, groups, part, tab, setTab, go, sex, only, isolate, save }}
      saved={marked}
      video={show}
      back={() => {
        choose(null);
        setRight(!small());
      }}
      close={() => setRight(false)}
      credits={() => show('Credits')}
    />
  );
  function run(input) {
    const action = actionSchema.parse(input);
    switch (action.type) {
      case 'show':
        return go(lookup.get(action.key));
      case 'pair':
        to('/compare');
        compare({ requested: action.keys });
        return;
      case 'practice':
        return to('/assessments');
      case 'lesson':
        return show(systems[s]);
      case 'microscope':
        to('/labs/histology');
        inspect(action.slide);
        return;
    }
  }
  const common = {
    molecule,
    selectMolecule,
    groups,
    go,
    to,
    show,
    profile,
    patch,
    lookup,
    items,
    saved,
    whole,
    inspect,
    openLab,
    restoreScene: (data) => {
      apply(data);
      openStudio(true);
    },
  };
  return (
    <Shell {...{ path, to, show, work, openLab }}>
      <React.Suspense
        fallback={
          <div className="boot" role="status">
            Opening workspace…
          </div>
        }
      >
        {path === '/' ? (
          <Home
            {...common}
            browse={(r) => {
              setRegion(r.toLowerCase());
              to('/explorer');
              setLeft(true);
            }}
          />
        ) : path === '/compare' ? (
          <Compare
            key={comparison?.requested?.join('|') || 'comparison'}
            {...common}
            scene={comparison}
          />
        ) : !work ? (
          <Pages {...common} path={path} />
        ) : (
          <>
            {!full && (
              <Toolbar
                title={
                  lab
                    ? lab + ' lab'
                    : studio
                      ? 'Virtual dissection'
                      : layers.length >= 4
                        ? 'Whole body'
                        : systems[system].name
                }
                history={stack}
                step={step}
                compare={() => to('/compare')}
                save={() => openStudio(true)}
                {...{ multi, part, only, hide, display, change, controls }}
                setMulti={(value) => {
                  setMulti(value);
                  if (!value && display.marks.length)
                    change({ ...display, marks: [] });
                }}
                focus={(a) => controls.current?.focus(a)}
              />
            )}
            <main
              style={{ '--leftSize': lw + 'px', '--rightSize': rw + 'px' }}
              className={[
                left && !full ? 'left' : '',
                right && !full ? 'right' : '',
                full ? 'full' : '',
              ].join(' ')}
            >
              {!full &&
                (left ? (
                  <>
                    <SystemTree
                      key={region}
                      {...{
                        groups,
                        go,
                        sex,
                        region,
                        system,
                        layers,
                        list,
                        separate,
                        overlay,
                        display,
                        change,
                        pick,
                        part,
                        whole,
                        only,
                      }}
                      hidePanel={() => setLeft(false)}
                    />
                    <Resize side="left" width={lw} set={resizeL} />
                  </>
                ) : (
                  <Tool
                    className="panel reopen l"
                    title="Body systems"
                    onClick={() => {
                      setLeft(true);
                      if (small()) setRight(false);
                    }}
                  >
                    <PanelLeftOpen />
                    <span>Systems</span>
                  </Tool>
                ))}
              <div className="stage">
                {!full && system !== 11 && (
                  <div className="gender panel">
                    {[
                      ['Male', Mars],
                      ['Female', Venus],
                    ].map(([name, I]) => (
                      <button
                        key={name}
                        className={name === sex ? 'on' : ''}
                        aria-pressed={name === sex}
                        onClick={() => switchSex(name)}
                      >
                        <I />
                        {name}
                      </button>
                    ))}
                  </div>
                )}
                {!full && (
                  <div className="datasetBadge">
                    <span>
                      {system === 11
                        ? 'Cell · Schematic'
                        : system === 12
                          ? 'Female · HRA'
                          : system === 9
                            ? 'Male · Atlas'
                            : sex === 'Female'
                              ? 'Shared model'
                              : only
                                ? 'Structure'
                                : 'Gross anatomy'}
                    </span>
                    <button onClick={() => show('Coverage')}>
                      View coverage
                    </button>
                  </div>
                )}
                <Viewer
                  {...{
                    controls,
                    display,
                    restoreCamera,
                    mode,
                    labels,
                    sex,
                    system,
                    part,
                    only,
                    layers,
                    choose: pick,
                  }}
                />
                {only && (
                  <button
                    className="leave panel"
                    onClick={() => {
                      remember();
                      clearScene();
                      choose(null);
                      if (small()) setRight(false);
                    }}
                  >
                    <X size={16} />
                    Exit isolation
                  </button>
                )}
                <div className="dock panel">
                  <Tool
                    title="Rotate"
                    className={mode === 'rotate' ? 'active' : ''}
                    onClick={() => setMode('rotate')}
                  >
                    <Rotate3d />
                  </Tool>
                  <Tool
                    title="Pan"
                    className={mode === 'pan' ? 'active' : ''}
                    onClick={() => setMode('pan')}
                  >
                    <Hand />
                  </Tool>
                  <b />
                  <Tool
                    title="Zoom out"
                    onClick={() => controls.current?.magnify(0.8)}
                  >
                    <Minus />
                  </Tool>
                  <Tool
                    title="Zoom in"
                    onClick={() => controls.current?.magnify(1.25)}
                  >
                    <Plus />
                  </Tool>
                  <b />
                  <Tool
                    title={labels ? 'Hide labels' : 'Show labels'}
                    className={labels ? 'active' : ''}
                    onClick={() => setLabels(!labels)}
                  >
                    <Tags />
                  </Tool>
                  <Tool
                    title="Dissection studio"
                    className={
                      studio || display.plane !== 'Off' || display.hidden.length
                        ? 'active'
                        : ''
                    }
                    onClick={openStudio}
                  >
                    <Scissors />
                  </Tool>
                  <Tool
                    title="Reset view"
                    onClick={() => controls.current?.reset()}
                  >
                    <RotateCcw />
                  </Tool>
                  <Tool
                    title={full ? 'Exit expanded view' : 'Expand view'}
                    onClick={() => setFull(!full)}
                  >
                    {full ? <Minimize /> : <Maximize />}
                  </Tool>
                </div>
              </div>
              {!full &&
                (right ? (
                  lab ? (
                    <Labs
                      {...{ groups, system, part, inspect }}
                      progress={progress}
                      track={track}
                      molecular={(id) => {
                        selectMolecule(id);
                        to('/labs/molecular');
                      }}
                      topic={lab}
                      set={openLab}
                      view={study}
                      guide={() => {
                        to('/explorer');
                        setRight(true);
                      }}
                      close={() => {
                        to('/explorer');
                        setRight(false);
                      }}
                    />
                  ) : studio ? (
                    tools
                  ) : (
                    guide
                  )
                ) : (
                  <Tool
                    title="Open guide"
                    className="panel reopen r"
                    onClick={() => {
                      setRight(true);
                      if (small()) setLeft(false);
                    }}
                  >
                    <PanelRightOpen />
                    <span>Guide</span>
                  </Tool>
                ))}
              {!full && (
                <>
                  <button className="credit" onClick={() => show('Credits')}>
                    <Info size={14} /> Sources & credits
                  </button>
                  <a
                    href="https://sumitjagtap.dev"
                    className="author"
                    rel="noreferrer"
                    target="_blank"
                  >
                    Built by <strong>Sumit Jagtap</strong>
                    <ArrowUpRight size={14} />
                  </a>
                </>
              )}
              {!full && right && (
                <Resize side="right" width={rw} set={resizeR} />
              )}
            </main>
          </>
        )}
      </React.Suspense>
      {warning && (
        <button className="warning" role="alert" onClick={() => warn('')}>
          {warning} <X size={14} />
        </button>
      )}
      {slide && (
        <Dialog title="Virtual microscope" wide close={() => inspect(null)}>
          <Microscope
            id={slide}
            open={() => {
              inspect(null);
              if (slide === 'renal') study(6, 'Kidney.l');
              else study(11);
            }}
          />
        </Dialog>
      )}
      {modal === 'About' ? (
        <Dialog title="About Anatomia" close={() => show(null)}>
          <p>Project Infinity · Release {__RELEASE__}</p>
          <p>Build date {__BUILT__} UTC</p>
          <p>
            Created by Sumit Jagtap for education. Scientific review is pending.
          </p>
          <button className="textlink" onClick={() => show('Credits')}>
            Sources and rights
          </button>
        </Dialog>
      ) : (
        modal && (
          <Dialogs
            key={modal.s ?? modal}
            clearSaved={setSaved}
            run={run}
            part={work ? part : null}
            {...{ modal, groups, go, saved, show }}
            close={() => show(null)}
          />
        )
      )}
    </Shell>
  );
}
function Bootstrap() {
  const [data, set] = useState(null),
    [attempt, retry] = useState(0),
    [error, fail] = useState('');
  useEffect(() => {
    let active = true;
    loadCatalog()
      .then((groups) => {
        if (active) set(groups);
      })
      .catch((e) => {
        if (active)
          fail(
            e.message.includes('HTTPS')
              ? e.message
              : 'Atlas data is unavailable or failed verification.',
          );
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  if (data) return <App groups={data} />;
  return (
    <main className="boot">
      <img width="52" alt="" src={import.meta.env.BASE_URL + 'mark.svg'} />
      <h2>Anatomia</h2>
      <p role="status">{error || 'Opening the atlas…'}</p>
      {error && (
        <button
          className="primary"
          onClick={() => {
            fail('');
            retry(attempt + 1);
          }}
        >
          Retry
        </button>
      )}
    </main>
  );
}
createRoot(document.querySelector('#root')).render(<Bootstrap />);
