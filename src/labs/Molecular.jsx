import React, { useEffect, useRef, useState } from 'react';
import {
  createViewer,
  SurfaceType,
  setSyncSurface,
} from '3dmol/build/3Dmol.es6-min.js';
import { ArrowUpRight, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { molecules } from './molecules';
import { inflate } from '../models';
import { Tool } from '../Guide';
// The CSP disallows blob workers. These three small, fixed structures can use synchronous surface primitives.
setSyncSurface(true);
function Field({ entry }) {
  const mount = useRef(null),
    viewer = useRef(null);
  const [style, setStyle] = useState(
      entry.id === '4HHB' ? 'Ribbon' : 'Ball and stick',
    ),
    [chain, limit] = useState(''),
    [loaded, setLoaded] = useState(false),
    [status, setStatus] = useState('Loading coordinates…'),
    [version, retry] = useState(0);
  const [count, setCount] = useState(0);
  useEffect(() => {
    let active = true,
      box,
      view;
    async function create() {
      try {
        setStatus('Checking coordinates…');
        const raw = await (await inflate(entry.id + '.bin')).text();
        if (!active) return;
        if (!document.createElement('canvas').getContext('webgl2')) {
          setStatus(
            'This viewer requires WebGL 2. The record and reading links remain available.',
          );
          return;
        }
        view = createViewer(mount.current, {
          backgroundColor: '#eef6ff',
          antialias: true,
        });
        viewer.current = view;
        const model = view.addModel(raw, entry.format, { keepH: false });
        if (!model.selectedAtoms({}).length) throw Error('Missing coordinates');
        box = new ResizeObserver(() => view.resize());
        box.observe(mount.current);
        setLoaded(true);
      } catch {
        if (active) setStatus('Unable to load coordinates');
      }
    }
    create();
    return () => {
      active = false;
      box?.disconnect();
      view?.destroy();
      viewer.current = null;
    };
  }, [entry, version]);
  useEffect(() => {
    if (!loaded) return;
    const view = viewer.current;
    let active = true;
    async function draw() {
      try {
        const visible = chain ? { chain } : {};
        view.removeAllSurfaces();
        view.setStyle({}, {});
        if (style === 'Ribbon') {
          view.setStyle(visible, { cartoon: { colorscheme: 'chain' } });
          view.setStyle(
            { ...visible, resn: 'HEM' },
            { stick: { radius: 0.21 } },
          );
        } else if (style === 'Ball and stick') {
          view.setStyle(visible, {
            stick: { radius: 0.13 },
            sphere: { scale: 0.24 },
          });
        }
        const n = view.selectedAtoms(visible).length;
        if (!n) throw Error('No atoms in selection');
        setCount(n);
        view.zoomTo(visible);
        if (style === 'Surface') {
          setStatus('Calculating surface…');
          await view.addSurface(
            SurfaceType.VDW,
            { colorscheme: entry.id === '4HHB' ? 'chain' : 'Jmol' },
            visible,
          );
        }
        if (active) {
          view.render();
          setStatus('');
        }
      } catch {
        if (active) setStatus('Unable to draw selection');
      }
    }
    draw();
    return () => {
      active = false;
    };
  }, [loaded, style, chain, entry]);
  const command = (fn) => () => {
    if (viewer.current && loaded) fn(viewer.current).render();
  };
  return (
    <div className="structureField">
      <div className="rowActions">
        {(entry.id === '4HHB'
          ? ['Ribbon', 'Ball and stick', 'Surface']
          : ['Ball and stick', 'Surface']
        ).map((t) => (
          <button
            key={t}
            className={style === t ? 'action' : 'secondary'}
            aria-pressed={style === t}
            onClick={() => setStyle(t)}
          >
            {t}
          </button>
        ))}
        <select
          aria-label="Molecular chain"
          value={chain}
          onChange={(e) => limit(e.target.value)}
        >
          <option value="">All chains</option>
          {entry.chains.map((c) => (
            <option value={c} key={c}>
              Chain {c}
            </option>
          ))}
        </select>
      </div>
      <div
        className="viewportMol"
        role="group"
        aria-label="Rotate molecule with arrow keys"
        tabIndex={0}
        onKeyDown={(e) => {
          const a = {
            ArrowLeft: [-12, 'y'],
            ArrowRight: [12, 'y'],
            ArrowUp: [-12, 'x'],
            ArrowDown: [12, 'x'],
          }[e.key];
          if (a) {
            command((v) => v.rotate(...a))();
            e.preventDefault();
          }
        }}
      >
        <div ref={mount} className="moleculeMount" />
        {status && (
          <div className="coordinateStatus" role="status">
            {status}
            {status.startsWith('Unable') && (
              <button
                className="textlink"
                onClick={() => {
                  setLoaded(false);
                  retry((v) => v + 1);
                }}
              >
                Retry
              </button>
            )}
          </div>
        )}
      </div>
      <div className="rowActions">
        <Tool title="Zoom molecule in" onClick={command((v) => v.zoom(1.23))}>
          <ZoomIn />
        </Tool>
        <Tool title="Zoom molecule out" onClick={command((v) => v.zoom(0.82))}>
          <ZoomOut />
        </Tool>
        <Tool
          title="Fit molecule"
          onClick={command((v) => v.zoomTo(chain ? { chain } : {}))}
        >
          <RotateCcw />
        </Tool>
        <small>
          {count.toLocaleString('en-US')} selected atoms · Drag or use arrow
          keys to rotate
        </small>
      </div>
    </div>
  );
}
export default function Molecular({ molecule, selectMolecule, to }) {
  const entry = molecules.find((m) => m.id === molecule) || molecules[0];
  return (
    <div className="page">
      <div className="kicker">Biology labs · Protein Data Bank</div>
      <h1>Molecular Lab</h1>
      <div className="structureLab">
        <Field key={entry.id} entry={entry} />
        <section className="sheet">
          <select
            aria-label="Structure record"
            value={entry.id}
            onChange={(e) => selectMolecule(e.target.value)}
          >
            {molecules.map((x) => (
              <option value={x.id} key={x.id}>
                {x.id} · {x.name}
              </option>
            ))}
          </select>
          <h2>{entry.name}</h2>
          <b>{entry.species}</b>
          <span>X-ray diffraction · {entry.resolution.toFixed(2)} Å</span>
          <p>{entry.description}</p>
          <small>
            3Dmol.js · Experimental coordinates. Ribbons, inferred bonds, colors
            and van der Waals surfaces are calculated illustrations. Solvent and
            alternate sites may be omitted.
          </small>
          <a
            className="textlink"
            target="_blank"
            rel="noreferrer"
            href={'https://www.rcsb.org/structure/' + entry.id}
          >
            PDB {entry.id} · {entry.version}
            <ArrowUpRight />
          </a>
          <a
            className="textlink"
            target="_blank"
            rel="noreferrer"
            href={'https://doi.org/' + entry.doi}
          >
            {entry.authors}
          </a>
          <small>wwPDB · CC0 · Lesson unreviewed</small>
          <button className="secondary" onClick={() => to('/labs/bioscale')}>
            BioScale Navigator
          </button>
        </section>
      </div>
    </div>
  );
}
