import React, { useState } from 'react';
import {
  Layers,
  PanelLeftClose,
  Eye,
  EyeOff,
  ChevronRight,
  ChevronDown,
  Scan,
  Search,
  Undo2,
  Redo2,
  Columns2,
  Save,
  Focus,
  Plus,
  Rotate3d,
  Box,
  X,
} from 'lucide-react';
import { Icon, Tool } from '../Guide';
import { systems } from '../lessons';
import { shared } from '../models';
import { Regions } from '../atlas/Regions';
import { Slider } from '../studio/Studio';
export function SystemTree({
  groups,
  go,
  sex,
  region,
  system,
  layers,
  list,
  separate,
  overlay,
  hidePanel,
  display,
  change,
  pick,
  part,
  whole,
  only,
}) {
  const [mode, set] = useState(region ? 'Regions' : 'Systems'),
    [open, expand] = useState(null),
    [q, query] = useState('');
  const visible = [system, ...layers];
  const filtered = groups.map((group, i) =>
    i === (sex === 'Male' ? 12 : 9)
      ? []
      : group.filter((x) => sex !== 'Female' || shared(x)),
  );
  const matches = q
    ? filtered
        .flat()
        .filter((x) =>
          (x.name + ' ' + x.side).toLowerCase().includes(q.toLowerCase()),
        )
    : [];
  const row = (a) => (
    <button
      className="subrow"
      key={a.key}
      aria-pressed={a.key === part?.key}
      onClick={() => go(a)}
    >
      {a.name} {a.side && '· ' + a.side}
      <ChevronRight size={15} />
    </button>
  );
  const marked = filtered
    .flat()
    .filter((x) => display.marks.includes(x.key) || part?.key === x.key);
  return (
    <aside className="panel systems tree">
      <div className="line">
        <h2>Atlas</h2>
        <Tool title="Collapse systems" onClick={hidePanel}>
          <PanelLeftClose />
        </Tool>
      </div>
      <label className="treeSearch">
        <Search size={15} />
        <input
          aria-label="Find anatomy"
          placeholder="Find anatomy"
          value={q}
          onChange={(e) => query(e.target.value)}
        />
        {q && (
          <Tool title="Clear search" onClick={() => query('')}>
            <X size={14} />
          </Tool>
        )}
      </label>
      {q ? (
        <div className="systemScroll">
          <small>{matches.length} results · first 75</small>
          {matches.slice(0, 75).map(row)}
        </div>
      ) : (
        <>
          <div className="browseSwitch">
            {['Systems', 'Regions', 'Layers'].map((v) => (
              <button key={v} aria-pressed={mode === v} onClick={() => set(v)}>
                {v}
              </button>
            ))}
          </div>
          {mode === 'Regions' ? (
            <Regions
              groups={filtered}
              go={go}
              female={sex === 'Female'}
              initialRegion={region}
            />
          ) : (
            <div className="systemScroll">
              {mode === 'Layers' ? (
                <div className="layerList">
                  <h3>Visible layers</h3>
                  <p>
                    Adjust each system independently. Covering layers start in
                    ghost mode.
                  </p>
                  {visible.map((i) => (
                    <div className="layerSlider" key={i}>
                      <Slider
                        min={5}
                        max={100}
                        label={systems[i].name + ' opacity'}
                        value={display.alphas[i] ?? 100}
                        onChange={(v) =>
                          change({
                            ...display,
                            alphas: { ...display.alphas, [i]: v },
                          })
                        }
                      />
                      {visible.length > 1 && (
                        <Tool
                          title={'Remove ' + systems[i].name}
                          onClick={() => overlay(i)}
                        >
                          <EyeOff size={15} />
                        </Tool>
                      )}
                    </div>
                  ))}
                  <button
                    className="textlink"
                    onClick={() => change({ ...display, alphas: {} })}
                  >
                    Reset layer opacity
                  </button>
                  <h3>Selected · {marked.length}</h3>
                  {marked.length ? (
                    marked.map((x) => (
                      <button
                        className="subrow"
                        key={x.key}
                        onClick={() => pick(x)}
                      >
                        {x.name} {x.side}
                      </button>
                    ))
                  ) : (
                    <p>
                      Select a label or surface. Use multi-select to group
                      structures.
                    </p>
                  )}
                  <h3>Hidden · {display.hidden.length}</h3>
                  {display.hidden.map((k) => (
                    <button
                      key={k}
                      className="subrow"
                      onClick={() =>
                        change({
                          ...display,
                          hidden: display.hidden.filter((x) => x !== k),
                        })
                      }
                    >
                      Restore {filtered.flat().find((x) => x.key === k)?.name}
                    </button>
                  ))}
                  {display.hidden.length > 0 && (
                    <button
                      className="textlink"
                      onClick={() => change({ ...display, hidden: [] })}
                    >
                      Restore all
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <button
                    className={
                      'wholeRow ' + (layers.length >= 4 ? 'active' : '')
                    }
                    onClick={whole}
                  >
                    <Scan />
                    Whole body
                    <Layers size={15} />
                  </button>
                  {list.map((n) => {
                    const active = system === n,
                      on = visible.includes(n),
                      a = systems[n],
                      opened = open === n;
                    const rows = filtered[n],
                      assemblies = rows.filter((x) => x.members);
                    const sets = Object.groupBy(
                      rows.filter((x) => !x.members),
                      (x) => x.region || 'Other',
                    );
                    return (
                      <React.Fragment key={n}>
                        <div className={'system ' + (active ? 'current' : '')}>
                          <button onClick={() => go(a)}>
                            <Icon s={n} />
                            {a.name}
                          </button>
                          {!separate(n) && (
                            <Tool
                              title={
                                active && !layers.length
                                  ? 'Show only ' + a.name
                                  : (on ? 'Hide ' : 'Overlay ') + a.name
                              }
                              onClick={() => overlay(n)}
                              className={on ? 'blue' : ''}
                            >
                              {on ? <Eye /> : <EyeOff />}
                            </Tool>
                          )}
                          <Tool
                            title={
                              (opened ? 'Collapse ' : 'Expand ') +
                              a.name +
                              ' tree'
                            }
                            aria-expanded={opened}
                            onClick={() => expand(opened ? null : n)}
                          >
                            {opened ? <ChevronDown /> : <ChevronRight />}
                          </Tool>
                        </div>
                        {opened && (
                          <div className="branches">
                            {assemblies.map((x) => (
                              <details key={x.key}>
                                <summary>{x.name}</summary>
                                <button
                                  className="textlink"
                                  onClick={() => go(x)}
                                >
                                  Isolate {x.name}
                                </button>
                                {x.members
                                  .map((i) => groups[n][i])
                                  .filter((a) => sex !== 'Female' || shared(a))
                                  .map(row)}
                              </details>
                            ))}
                            {Object.entries(sets).map(([r, entries]) => (
                              <details key={r}>
                                <summary>
                                  {r} · {entries.length}
                                </summary>
                                {entries.map(row)}
                              </details>
                            ))}
                          </div>
                        )}
                      </React.Fragment>
                    );
                  })}
                </>
              )}
            </div>
          )}
        </>
      )}
    </aside>
  );
}
export function Resize({ side, width, set }) {
  const [min, max] = side === 'left' ? [225, 350] : [285, 420];
  const apply = (n) => set(Math.min(max, Math.max(min, Math.round(n))));
  const sign = side === 'left' ? 1 : -1;
  return (
    <div
      className={'splitter ' + side}
      role="separator"
      aria-label={'Resize ' + side + ' panel'}
      tabIndex={0}
      aria-orientation="vertical"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={width}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          apply(width + (e.key === 'ArrowRight' ? 10 : -10) * sign);
          e.preventDefault();
        }
      }}
      onPointerDown={(e) => {
        const x = e.clientX,
          t = e.currentTarget;
        t.setPointerCapture(e.pointerId);
        t.onpointermove = (m) => apply(width + (m.clientX - x) * sign);
        t.onlostpointercapture = () => {
          t.onpointermove = null;
        };
      }}
    />
  );
}
export function Toolbar({
  title,
  history,
  step,
  compare,
  save,
  multi,
  setMulti,
  part,
  only,
  focus,
  hide,
  display,
  change,
  controls,
}) {
  return (
    <div className="modelToolbar">
      <div className="crumb">
        <Box />
        <strong>{title}</strong>
      </div>
      <select
        aria-label="Camera orientation"
        value=""
        onChange={(e) => controls.current?.preset(e.target.value)}
      >
        <option value="" disabled>
          Orientation
        </option>
        {['Front', 'Back', 'Left', 'Right', 'Top', 'Bottom'].map((v) => (
          <option key={v} value={v}>
            {v === 'Top' ? 'Superior' : v === 'Bottom' ? 'Inferior' : v}
          </option>
        ))}
      </select>
      <Tool
        title="Perspective"
        aria-pressed={display.perspective}
        onClick={() =>
          change({ ...display, perspective: !display.perspective })
        }
      >
        <Rotate3d />
      </Tool>
      {!only && (
        <Tool
          title="Multi-select"
          aria-pressed={multi}
          onClick={() => setMulti(!multi)}
        >
          <Plus />
        </Tool>
      )}
      {!only && part && (
        <>
          <Tool title="Focus selection" onClick={() => focus(part)}>
            <Focus />
          </Tool>
          <Tool title="Hide selection" onClick={hide}>
            <EyeOff />
          </Tool>
          <Tool
            title="Ghost surroundings"
            aria-pressed={display.ghost}
            onClick={() => change({ ...display, ghost: !display.ghost })}
          >
            <Layers />
          </Tool>
        </>
      )}
      <Tool
        title="Undo"
        disabled={!history.past.length}
        onClick={() => step(-1)}
      >
        <Undo2 />
      </Tool>
      <Tool
        title="Redo"
        disabled={!history.future.length}
        onClick={() => step(1)}
      >
        <Redo2 />
      </Tool>
      <button className="compareBtn" onClick={compare}>
        <Columns2 />
        Compare
      </button>
      <button className="saveBtn" aria-label="Save to scene notebook" onClick={save}>
        <Save />
        <span>Save</span>
      </button>
    </div>
  );
}
