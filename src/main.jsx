import React, { useState, useRef, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Box,
  BookOpen,
  GraduationCap,
  Bookmark,
  Search,
  CircleHelp,
  Layers,
  Eye,
  EyeOff,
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
  Microscope as Scope,
  PanelLeftClose,
  PanelLeftOpen,
  ArrowUpRight,
  PanelRightOpen,
  Info,
  X,
  Menu,
  ChevronRight,
} from 'lucide-react';
import '@fontsource-variable/inter';
import './style.css';
import { systems } from './lessons';
import { loadCatalog, shared } from './models';
import Viewer from './Viewer';
import { Guide, Icon, Tool } from './Guide';
import Dialogs, { Dialog } from './Dialogs';
import { Labs } from './labs/Labs';
import { Microscope } from './labs/Microscope';

import { Studio } from './studio/Studio';
import { initial, resolveScene, standalone } from './studio/scene';
import { migrate, systemKey, systemIds } from './atlas/catalog';
import { Regions } from './atlas/Regions';
import './workspace.css';
const nav = [
  ['Explorer', Box],
  ['Library', BookOpen],
  ['Labs', Scope],
  ['Quizzes', GraduationCap],
  ['Saved', Bookmark],
];
const small = () => matchMedia('(max-width: 960px)').matches;
function App({ groups }) {
  const [lab, setLab] = useState(null),
    [slide, inspect] = useState(null);
  function openLab(topic) {
    setLab(topic);
    setStudio(false);
    setRight(true);
    setFull(false);
    if (small()) setLeft(false);
  }
  function study(s, id) {
    const item = id ? groups[s].find((a) => a.id === id) : systems[s];
    go(item);
    openLab(lab || 'BioScale');
  }
  const [display, change] = useState(initial),
    [studio, setStudio] = useState(false),
    [restoreCamera, restore] = useState(null);
  function clearScene() {
    setLab(null);
    change({ ...initial, quality: display.quality });
    setStudio(false);
    restore(null);
  }
  const [regions, setRegions] = useState(false);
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
  const [modal, show] = useState(null),
    [menu, showMenu] = useState(false);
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
        showMenu(false);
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
  function go(a) {
    clearScene();
    show(null);
    showMenu(false);
    if (a.s === 12) setSex('Female');
    if (a.s === 9 || !shared(a)) setSex('Male');
    setSystem(a.s);
    setLayers([]);
    choose(a.key ? a : null, true);
    setRight(!small() || !!a.key);
    if (small()) setLeft(false);
  }
  function switchSex(next) {
    if (sex === next) return;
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
    clearScene();
    if (separate(n)) {
      go(systems[n]);
      return;
    }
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
  function openStudio() {
    setLab(null);
    setRight(true);
    setFull(false);
    setStudio(true);
    if (small()) setLeft(false);
  }
  const tools = (
    <Studio
      {...{ groups, part, display, change }}
      only={!!only}
      label={part?.name ?? systems[system].name}
      close={() => {
        setStudio(false);
        setRight(false);
      }}
      guide={() => setStudio(false)}
      preset={(key) => controls.current?.preset(key)}
      hide={() => {
        change({ ...display, hidden: [...display.hidden, part.key] });
        choose(null);
      }}
      save={() => ({
        version: 1,
        sex,
        part: part?.key ?? null,
        only: !!only,
        labels,
        system: systemIds[system],
        layers: layers.map((s) => systemIds[s]),
        display,
        camera: controls.current?.snapshot(),
      })}
      restore={(data) => {
        const r = resolveScene(data, groups);
        if (data.sex === 'Female' && r.part && !shared(r.part))
          throw Error('Incompatible part');
        setSystem(r.system);
        setSex(data.sex);
        setLayers(r.layers);
        setLabels(data.labels);
        choose(r.part, data.only);
        change(data.display);
        restore([...data.camera]);
      }}
    />
  );
  const guide = (
    <Guide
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
  const navigate = (name) => {
    showMenu(false);
    if (name === 'Labs') {
      openLab(lab || 'BioScale');
      return;
    }
    if (name === 'Explorer') {
      setLab(null);
      setStudio(false);
      show(null);
      setFull(false);
      controls.current?.reset();
    } else show(name);
  };
  return (
    <>
      <header>
        <button
          className="logo"
          onClick={() => {
            setFull(false);
            go(systems[0]);
          }}
        >
          <img src={import.meta.env.BASE_URL + 'mark.svg'} alt="" />
          Anatomia <span className="infinity">∞</span>
        </button>
        <nav>
          {nav.map(([label, I], i) => (
            <button
              onClick={() => navigate(label)}
              className={(lab ? label === 'Labs' : !i) ? 'active' : ''}
              key={label}
            >
              <I />
              {label}
            </button>
          ))}
        </nav>
        <button
          aria-label="Search anatomy..."
          className="search"
          onClick={() => show('Search')}
        >
          <Search />
          <span>Search anatomy...</span>
          <kbd>/</kbd>
        </button>
        <Tool title="Explorer help" onClick={() => show('Explorer help')}>
          <CircleHelp />
        </Tool>
        <a
          className="avatar"
          target="_blank"
          rel="noreferrer"
          href="https://sumitjagtap.dev"
          title="Sumit Jagtap · Portfolio"
        >
          SJ
        </a>
        <Tool
          className="hamburger"
          title="Navigation menu"
          onClick={() => showMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </Tool>
        {menu && (
          <div className="menu panel">
            {nav.map(([label, I]) => (
              <button key={label} onClick={() => navigate(label)}>
                <I />
                {label}
              </button>
            ))}
            <button onClick={() => navigate('Credits')}>Credits</button>
          </div>
        )}
      </header>
      <main
        className={[
          left && !full ? 'left' : '',
          right && !full ? 'right' : '',
          full ? 'full' : '',
        ].join(' ')}
      >
        {!full &&
          (left ? (
            <aside className="panel systems">
              <div className="line">
                <Layers className="layer" />
                <div className="browseSwitch">
                  <button
                    aria-pressed={!regions}
                    onClick={() => setRegions(false)}
                  >
                    Systems
                  </button>
                  <button
                    aria-pressed={regions}
                    onClick={() => setRegions(true)}
                  >
                    Regions
                  </button>
                </div>
                <Tool title="Collapse systems" onClick={() => setLeft(false)}>
                  <PanelLeftClose />
                </Tool>
              </div>
              {regions ? (
                <Regions
                  groups={groups.map((group) =>
                    group.filter((x) => sex !== 'Female' || shared(x)),
                  )}
                  go={go}
                  female={sex === 'Female'}
                />
              ) : (
                <div className="systemScroll">
                  {list.map((n) => {
                    const active = system === n,
                      visible = active || layers.includes(n),
                      a = systems[n];
                    return (
                      <div
                        key={n}
                        className={
                          'system ' +
                          (active ? 'current' : '') +
                          (n === 11 ? ' cell' : '')
                        }
                      >
                        <button onClick={() => go(a)}>
                          <Icon s={n} />
                          {a.name}
                        </button>
                        {separate(n) ? (
                          <Tool
                            title={
                              n === 11 ? 'Explore cell' : 'Explore ' + a.name
                            }
                            onClick={() => go(a)}
                          >
                            <ChevronRight />
                          </Tool>
                        ) : (
                          <Tool
                            title={
                              active && !layers.length
                                ? 'Show only ' + a.name
                                : (visible ? 'Hide ' : 'Overlay ') + a.name
                            }
                            onClick={() => overlay(n)}
                            className={visible ? 'blue' : ''}
                          >
                            {visible ? <Eye /> : <EyeOff />}
                          </Tool>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </aside>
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
          {!full && (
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
              <button onClick={() => show('Coverage')}>View coverage</button>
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
              choose,
            }}
          />
          {only && (
            <button
              className="leave panel"
              onClick={() => {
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
            <Tool title="Reset view" onClick={() => controls.current?.reset()}>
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
                topic={lab}
                set={setLab}
                view={study}
                guide={() => setLab(null)}
                close={() => {
                  setRight(false);
                  setLab(null);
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
      </main>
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
      {modal && (
        <Dialogs
          key={modal.s ?? modal}
          clearSaved={setSaved}
          {...{ modal, groups, go, saved, show }}
          close={() => show(null)}
        />
      )}
    </>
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
