import { useState } from 'react';
import {
  X,
  RotateCcw,
  ChevronLeft,
  Trash2,
  Save,
  Eye,
  Download,
} from 'lucide-react';
import {
  initial,
  notebook,
  planes,
  sceneSchema,
  views,
  type Display,
  type Scene,
} from './scene';
import type { RecordRef } from '../atlas/catalog';
import './studio.css';
type Props = {
  display: Display;
  openNotes?: boolean;
  isolate: () => void;
  change: (v: Display) => void;
  part: RecordRef | null;
  groups: RecordRef[][];
  only: boolean;
  preset: (v: string) => void;
  close: () => void;
  guide: () => void;
  hide: () => void;
  save: () => unknown;
  restore: (s: Scene) => void;
  label: string;
};
export function Slider({
  label,
  min,
  max,
  value,
  onChange,
  unit = '%',
  step = 1,
}: {
  label: string;
  min: number;
  max: number;
  value: number;
  onChange: (v: number) => void;
  unit?: string;
  step?: number;
}) {
  return (
    <label className="slider">
      {label}
      <span>
        {value}
        {unit}
      </span>
      <input
        type="range"
        step={step}
        min={min}
        max={max}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(e.currentTarget.valueAsNumber)}
      />
    </label>
  );
}
function readScenes() {
  try {
    return sceneSchema
      .array()
      .max(20)
      .parse(JSON.parse(localStorage.getItem(notebook) ?? '[]'));
  } catch {
    return null;
  }
}
function Notebook({
  save,
  restore,
  label,
}: Pick<Props, 'save' | 'restore' | 'label'>) {
  const [scenes, set] = useState(readScenes);
  const [title, rename] = useState(label.slice(0, 70)),
    [note, write] = useState(''),
    [message, status] = useState('');
  function update(next: Scene[]) {
    try {
      localStorage.setItem(notebook, JSON.stringify(next));
      set(next);
      return true;
    } catch {
      status('Unable to write to browser storage.');
      return false;
    }
  }
  if (!scenes)
    return (
      <p role="alert">
        Local notebook unavailable. Stored data has been left intact.
      </p>
    );
  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const result = sceneSchema.safeParse({
            ...Object(save()),
            title,
            note,
          });
          if (!result.success)
            return status(
              'Enter a title and wait for the model to finish loading.',
            );
          if (update([result.data, ...scenes])) {
            status('Saved in this browser.');
            write('');
          }
        }}
      >
        <label>
          Scene name
          <input
            required
            maxLength={70}
            value={title}
            onChange={(e) => rename(e.target.value)}
          />
        </label>
        <label>
          Study notes
          <textarea
            maxLength={1500}
            placeholder="What did you notice?"
            value={note}
            onChange={(e) => write(e.target.value)}
          />
        </label>
        <p>
          Stored on this device. Keep personal and patient data out of notes.
        </p>
        <button className="primary" disabled={scenes.length >= 20}>
          <Save size={16} />
          {scenes.length >= 20 ? 'Notebook full' : 'Save scene'}
        </button>
      </form>
      <div role="status">{message}</div>
      <h3>My scenes · {scenes.length} / 20</h3>
      {scenes.length > 0 && (
        <a
          className="link"
          download="anatomia-notebook.json"
          href={
            'data:application/json;charset=utf-8,' +
            encodeURIComponent(JSON.stringify(scenes, null, 2))
          }
        >
          <Download size={16} />
          Export notebook
        </a>
      )}
      {scenes.map((s, i) => (
        <div className="scene" key={i}>
          <button
            className="link"
            onClick={() => {
              try {
                restore(s);
                rename(s.title);
                write(s.note);
                status('Scene selected.');
              } catch {
                status('This scene needs a different atlas version.');
              }
            }}
          >
            {s.title}
          </button>
          <button
            className="tool"
            aria-label={'Delete ' + s.title}
            onClick={() => {
              if (
                confirm('Delete this local scene?') &&
                update(scenes.filter((x) => x !== s))
              )
                status('Scene deleted.');
            }}
          >
            <Trash2 size={16} />
          </button>
          <p>{s.note}</p>
        </div>
      ))}
    </>
  );
}
export function Studio(props: Props) {
  const {
    display: d,
    change,
    part,
    groups,
    only,
    preset,
    guide,
    close,
    hide,
  } = props;
  const [notes, toggle] = useState(!!props.openNotes);
  const patch = (v: Partial<Display>) => change({ ...d, ...v });
  const hidden = groups.flat().filter((a) => d.hidden.includes(a.key));
  return (
    <aside className="panel guide studio" aria-label="Dissection studio">
      <div className="gh">
        <button onClick={guide} className="back">
          <ChevronLeft size={15} />
          Study guide
        </button>
        <div className="line">
          <h2>Dissection studio</h2>
          <button className="tool" aria-label="Close studio" onClick={close}>
            <X />
          </button>
        </div>
      </div>
      <nav className="tabs">
        <button
          aria-pressed={!notes}
          className={!notes ? 'active' : ''}
          onClick={() => toggle(false)}
        >
          View tools
        </button>
        <button
          aria-pressed={notes}
          className={notes ? 'active' : ''}
          onClick={() => toggle(true)}
        >
          Notebook
        </button>
      </nav>
      <div className="guideBody" hidden={notes}>
        {part && (
          <div className="studioPick">
            <strong>{part.name}</strong>
            <button className="link" onClick={props.isolate}>
              {only ? 'Restore context' : 'Isolate selection'}
            </button>
          </div>
        )}
        <h3>Camera presets</h3>
        <div className="angles">
          {views.map((v) => (
            <button key={v} onClick={() => preset(v)}>
              {v}
            </button>
          ))}
        </div>
        <label>
          Section plane
          <select
            value={d.plane}
            onChange={(e) =>
              patch({ plane: e.target.value as Display['plane'] })
            }
          >
            {planes.map((v) => (
              <option key={v} value={v}>
                {v === 'Axial' ? 'Axial · Transverse' : v}
              </option>
            ))}
          </select>
        </label>
        {d.plane !== 'Off' && (
          <>
            {d.plane === 'Oblique' && (
              <>
                <Slider
                  label="Azimuth"
                  min={-180}
                  max={180}
                  value={d.angle}
                  unit="°"
                  onChange={(angle) => patch({ angle })}
                />
                <Slider
                  label="Elevation"
                  min={-90}
                  max={90}
                  value={d.tilt}
                  unit="°"
                  onChange={(tilt) => patch({ tilt })}
                />
              </>
            )}
            <Slider
              label="Plane offset"
              min={-100}
              max={100}
              value={d.offset}
              onChange={(offset) => patch({ offset })}
            />
            <label className="flip">
              <input
                type="checkbox"
                checked={d.flip}
                onChange={(e) => patch({ flip: e.target.checked })}
              />
              Reverse cut
            </label>
            <p>
              Open mesh edges show where surfaces were clipped. Offsets use
              model bounds. No internal tissue is inferred.
            </p>
          </>
        )}
        <Slider
          label="Surface opacity"
          min={10}
          max={100}
          value={d.opacity}
          onChange={(opacity) => patch({ opacity })}
        />
        <Slider
          label="Lighting"
          min={60}
          max={140}
          value={d.brightness}
          onChange={(brightness) => patch({ brightness })}
        />
        <label>
          Resolution
          <select
            value={d.quality}
            onChange={(e) =>
              patch({ quality: e.target.value as Display['quality'] })
            }
          >
            <option>Auto</option>
            <option>Economy</option>
            <option>High</option>
          </select>
        </label>
        {!only && part && !part.members && hidden.length < 300 && (
          <button className="link" onClick={hide}>
            Hide {part.name}
          </button>
        )}
        {hidden.map((x) => (
          <button
            key={x.key}
            className="link"
            onClick={() =>
              patch({ hidden: d.hidden.filter((k) => k !== x.key) })
            }
          >
            <Eye size={16} />
            Restore {x.name} {x.side}
          </button>
        ))}
        <button
          className="link"
          onClick={() => {
            change(initial);
            preset('Front');
          }}
        >
          <RotateCcw size={15} />
          Reset studio
        </button>
      </div>
      <div className="guideBody" hidden={!notes}>
        <Notebook {...props} />
      </div>
    </aside>
  );
}
