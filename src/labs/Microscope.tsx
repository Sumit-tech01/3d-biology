import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { inflate } from '../models';
import { Slider } from '../studio/Studio';
import { composite, planeFile, specimens, type Slide } from './specimens';
const clamp = (n: number, limit: number) =>
  Math.min(limit, Math.max(-limit, n));
export function Microscope({ id, open }: { id: Slide; open: () => void }) {
  const spec = specimens[id],
    renal = id === 'renal';
  const canvas = useRef<HTMLCanvasElement>(null);
  const [z, select] = useState(renal ? 8 : 1),
    [gain, expose] = useState(renal ? 2 : 3),
    [channels, show] = useState([true, true, true]);
  const [plane, set] = useState<{
    name: string;
    data: Uint16Array | Uint8Array;
  } | null>(null);
  const [error, fail] = useState(false),
    [tries, retry] = useState(0);
  const [zoom, magnify] = useState(1),
    [offset, move] = useState([0, 0]);
  const drag = useRef<number[] | null>(null);
  const name = planeFile(id, z);
  const ready = plane?.name === name;
  const pan = (x: number, y: number, mag = zoom) =>
    move([clamp(x, (mag - 1) / 2), clamp(y, (mag - 1) / 2)]);
  useEffect(() => {
    let active = true;
    fail(false);
    const pending = setTimeout(async () => {
      try {
        const raw = await (await inflate(name)).arrayBuffer();
        if (raw.byteLength !== spec.bytes) throw Error();
        if (active)
          set({
            name,
            data: renal ? new Uint16Array(raw) : new Uint8Array(raw),
          });
      } catch {
        if (active) fail(true);
      }
    }, 90);
    return () => {
      active = false;
      clearTimeout(pending);
    };
  }, [name, tries]);
  useEffect(() => {
    if (!ready) return;
    canvas.current
      ?.getContext('2d')
      ?.putImageData(
        new ImageData(composite(plane.data, channels, gain), 512, 512),
        0,
        0,
      );
  }, [ready, plane, gain, channels]);
  const size = zoom < 2 ? 100 : zoom < 4 ? 50 : 25;
  return (
    <div className="microscope">
      <div>
        <div className="field">
          <canvas
            ref={canvas}
            width="512"
            height="512"
            aria-label={
              spec.name +
              ' microscopy, plane ' +
              z +
              '. Zoom and then drag or use the arrow keys to pan.'
            }
            tabIndex={0}
            style={{
              visibility: ready ? 'visible' : 'hidden',
              transform:
                'translate(' +
                offset[0] * 100 +
                '%,' +
                offset[1] * 100 +
                '%) scale(' +
                zoom +
                ')',
            }}
            onKeyDown={(e) => {
              const x =
                  Number(e.key === 'ArrowLeft') -
                  Number(e.key === 'ArrowRight'),
                y = Number(e.key === 'ArrowUp') - Number(e.key === 'ArrowDown');
              if (x || y) {
                e.preventDefault();
                pan(offset[0] + x * 0.1, offset[1] + y * 0.1);
              }
            }}
            onPointerDown={(e) => {
              drag.current = [e.clientX, e.clientY, ...offset];
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!drag.current) return;
              const [x, y, dx, dy] = drag.current,
                w = e.currentTarget.clientWidth;
              pan(dx + (e.clientX - x) / w, dy + (e.clientY - y) / w);
            }}
            onLostPointerCapture={() => {
              drag.current = null;
            }}
          />
          {!ready && (
            <div className="planeStatus" role="status">
              {error ? (
                <button onClick={() => retry(tries + 1)}>
                  Slide unavailable · Retry
                </button>
              ) : (
                'Loading specimen…'
              )}
            </div>
          )}
          {ready && spec.spacing && (
            <span
              className="scaleBar"
              style={{
                width: (100 * size * zoom) / (spec.spacing * 512) + '%',
              }}
            >
              {size} µm
            </span>
          )}
        </div>
        <div className="slideCredit">
          {spec.author} · {spec.rights}
        </div>
        <a
          className="labLink"
          href={spec.source}
          rel="noreferrer"
          target="_blank"
        >
          scikit-image 0.24 · Specimen metadata
          <ArrowUpRight size={14} />
        </a>
        {!renal && (
          <a
            className="labLink"
            target="_blank"
            rel="noreferrer"
            href="https://doi.org/10.1016/j.cell.2006.01.040"
          >
            Original publication <ArrowUpRight size={14} />
          </a>
        )}
      </div>
      <div className="scopeControls">
        <small>Reference slide · {renal ? 'Mouse' : 'Human'}</small>
        <h3>{spec.name}</h3>
        <p>{spec.description}</p>
        {renal && (
          <>
            <Slider
              label="Optical plane"
              min={1}
              max={16}
              value={z}
              onChange={select}
              unit=" / 16"
            />
            <p>
              {spec.spacing} µm / pixel · {spec.step} µm per step
            </p>
            <div className="channels">
              {[605, 515, 450].map((nm, i) => (
                <button
                  key={nm}
                  disabled={
                    channels[i] && channels.filter(Boolean).length === 1
                  }
                  aria-pressed={channels[i]}
                  onClick={() =>
                    show(channels.map((v, j) => (j === i ? !v : v)))
                  }
                >
                  <i />
                  {nm} nm
                </button>
              ))}
            </div>
          </>
        )}
        <Slider
          label="Display gain"
          min={0.5}
          max={5}
          value={gain}
          step={0.1}
          onChange={expose}
          unit="×"
        />
        <Slider
          label="Digital zoom"
          min={1}
          max={8}
          value={zoom}
          unit="×"
          onChange={(m) => {
            magnify(m);
            pan((offset[0] * m) / zoom, (offset[1] * m) / zoom, m);
          }}
        />
        <p>
          Zoom, then drag or use arrow keys on the field. Gain can saturate
          bright pixels.
        </p>
        <button
          className="labLink"
          onClick={() => {
            expose(renal ? 2 : 3);
            move([0, 0]);
            magnify(1);
            select(renal ? 8 : 1);
            show([true, true, true]);
          }}
        >
          <RotateCcw size={15} />
          Reset microscope
        </button>
        <button className="primary" onClick={open}>
          {renal ? 'View human kidney in 3D' : 'View schematic cell'}
        </button>
      </div>
    </div>
  );
}
