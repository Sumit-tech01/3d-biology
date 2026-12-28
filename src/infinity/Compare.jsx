import './pages.css';
import React, { useMemo, useState, useRef } from 'react';
import {
  ArrowLeftRight,
  Link,
  Unlink,
  RotateCcw,
  ChevronLeft,
} from 'lucide-react';
import { systems } from '../lessons';
import Viewer from '../Viewer';
import { readNotebook, keyFor } from './store';
import { initial, resolveScene } from '../studio/scene';
const options = [
  'Heart',
  'Left lung',
  'Right lung',
  'Brain',
  'Skull',
  'Kidney.l',
  'Kidney.r',
  'Liver',
  'Stomach',
  'Uterus',
  'Left ventricle',
  'Right ventricle',
  'Right hand',
  'Left hand',
  'Right foot',
  'Left foot',
];
export default function Compare({
  scene,
  groups,
  lookup,
  go,
  to,
  restoreScene,
}) {
  const a = useRef(),
    b = useRef();
  const [sync, toggle] = useState(true),
    [pair, set] = useState(
      scene?.requested ?? [
        scene ? 'current' : 'Heart',
        scene?.part?.endsWith(':Heart') ? 'Left lung' : 'Heart',
      ],
    );
  const views = useMemo(() => {
    const results = new Map();
    function add(id, s, title) {
      if (!s) return;
      try {
        const r = resolveScene(s, groups);
        results.set(id, {
          title,
          source: s,
          system: r.system,
          layers: r.layers,
          sex: s.sex,
          part: r.part,
          only: s.only ? r.part : null,
          restoreCamera: s.camera,
          display: r.scene.display,
        });
      } catch {}
    }
    if (!scene?.requested) add('current', scene, 'Current · ' + scene?.title);
    readNotebook().forEach((s, i) => add('saved' + i, s, 'Saved · ' + s.title));
    for (const id of [...(scene?.requested || []), ...options]) {
      const x = lookup.get(id) ?? groups.flat().find((a) => a.id === id);
      if (x)
        results.set(id, {
          title: [x.side, x.name].filter(Boolean).join(' '),
          system: x.s,
          sex: x.s === 12 ? 'Female' : 'Male',
          part: x,
          only: x,
          display: initial,
          layers: [],
        });
    }
    for (const x of systems)
      results.set(keyFor(x), {
        title:
          x.title + (x.s === 9 ? ' · Male' : x.s === 12 ? ' · Female' : ''),
        system: x.s,
        sex: x.s === 12 ? 'Female' : 'Male',
        display: initial,
        layers: [],
      });
    return results;
  }, [groups, scene, lookup]);
  return (
    <div className="page comparison">
      <div className="titleRow">
        <button className="textlink" onClick={() => to('/explorer')}>
          <ChevronLeft />
          Explorer
        </button>
        <h1>Compare anatomy</h1>
        <button className="secondary" onClick={() => to('/labs/references')}>
          Female and male references
        </button>
        <button
          className="secondary"
          onClick={() => {
            set([...pair].reverse());
          }}
        >
          <ArrowLeftRight />
          Swap
        </button>
        <button
          className={sync ? 'action' : 'secondary'}
          aria-pressed={sync}
          onClick={() => {
            if (!sync) b.current?.sync(a.current?.snapshot());
            toggle(!sync);
          }}
        >
          {sync ? <Link /> : <Unlink />}Link cameras
        </button>
      </div>
      <div className="compareGrid">
        {pair.map((key, i) => {
          const v = views.get(key) || views.get('Heart'),
            ref = i ? b : a;
          return (
            <section key={i} className="comparePane">
              <div>
                <strong>{i ? 'B' : 'A'}</strong>
                <select
                  aria-label={i ? 'Right scene' : 'Left scene'}
                  value={key}
                  onChange={(e) =>
                    set(pair.map((x, k) => (i === k ? e.target.value : x)))
                  }
                >
                  {Array.from(views, ([id, x]) => (
                    <option value={id} key={id}>
                      {x.title}
                    </option>
                  ))}
                </select>
                <button
                  aria-label={i ? 'Reset right' : 'Reset left'}
                  onClick={() => ref.current?.reset()}
                >
                  <RotateCcw size={16} />
                </button>
              </div>
              <div className="modelView">
                <Viewer
                  key={key}
                  {...v}
                  labels={false}
                  controls={ref}
                  mode="rotate"
                  choose={() => {}}
                  onCamera={(pose) => {
                    if (sync) (i ? a : b).current?.sync(pose);
                  }}
                />
              </div>
              <button
                className="textlink"
                onClick={() =>
                  v.source
                    ? restoreScene(v.source)
                    : go(v.part || systems[v.system])
                }
              >
                Inspect {v.title}
              </button>
            </section>
          );
        })}
      </div>
      <p>
        Each model is fitted independently. Linked cameras share rotation,
        relative zoom and pan. Sizes and locations cannot be measured across
        these views.
      </p>
    </div>
  );
}
