import { useState, useEffect, useRef } from 'react';
import { RotateCcw } from 'lucide-react';
import { Slider } from '../studio/Studio';
import { inflate } from '../models';
import { voxels, planes, dims, slice, origin } from './volume';
export default function Radiology({ groups, go }) {
  const ref = useRef();
  const [plane, orient] = useState(0),
    [point, locate] = useState(origin),
    [width, windowWidth] = useState(255),
    [level, windowLevel] = useState(128),
    [reverse, flip] = useState(false);
  const [data, show] = useState(null),
    [failure, error] = useState(false),
    [version, retry] = useState(0),
    [guides, cross] = useState(true);
  const p = planes[plane],
    w = dims[p.x],
    h = dims[p.y],
    index = point[p.z];
  function setIndex(n) {
    locate(
      point.map((v, i) =>
        i === p.z ? Math.max(0, Math.min(dims[i] - 1, n)) : v,
      ),
    );
  }
  useEffect(() => {
    let active = true;
    inflate('icbm152.bin')
      .then((r) => r.arrayBuffer())
      .then((b) => {
        if (active) show(voxels(b));
      })
      .catch(() => {
        if (active) error(true);
      });
    return () => {
      active = false;
    };
  }, [version]);
  useEffect(() => {
    if (!data) return;
    const ctx = ref.current.getContext('2d');
    ctx.putImageData(
      new ImageData(slice(data, p, index, width, level, reverse), w, h),
      0,
      0,
    );
  }, [data, p, index, width, level, reverse, w, h]);
  return (
    <div className="page">
      <div className="kicker">Radiology Lab · T1 MRI template</div>
      <h1>Brain sections</h1>
      <p>
        Explore a skull-stripped population average from 152 adults. This
        teaching image is unsuitable for diagnosis. Click the image to move the
        crosshair, then change planes to inspect the same location.
      </p>
      <div className="structureLab">
        <div className="structureField">
          <div className="rowActions">
            {planes.map((a, i) => (
              <button
                key={a.name}
                aria-pressed={i === plane}
                className={i === plane ? 'action' : 'secondary'}
                onClick={() => orient(i)}
              >
                {a.name}
              </button>
            ))}
          </div>
          <div className="sliceStage">
            {data ? (
              <div
                className="scanSlice"
                style={{ width: 'min(100%, ' + (54 * w) / h + 'vh)' }}
              >
                <canvas
                  ref={ref}
                  width={w}
                  height={h}
                  tabIndex={0}
                  aria-label={
                    p.name +
                    ' brain section ' +
                    (index + 1) +
                    '. Up and down change slice.'
                  }
                  onKeyDown={(e) => {
                    if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
                      e.preventDefault();
                      setIndex(index + (e.key === 'ArrowUp' ? 1 : -1));
                    }
                  }}
                  onClick={(e) => {
                    const r = e.currentTarget.getBoundingClientRect(),
                      a = Math.min(
                        w - 1,
                        Math.floor(((e.clientX - r.left) / r.width) * w),
                      ),
                      b = Math.min(
                        h - 1,
                        Math.floor(((e.clientY - r.top) / r.height) * h),
                      );
                    locate(
                      point.map((n, k) =>
                        k === p.x
                          ? reverse
                            ? w - 1 - a
                            : a
                          : k === p.y
                            ? h - 1 - b
                            : n,
                      ),
                    );
                  }}
                />
                {guides && (
                  <>
                    <i
                      style={{
                        left:
                          ((reverse ? w - point[p.x] - 0.5 : point[p.x] + 0.5) *
                            100) /
                            w +
                          '%',
                      }}
                    />
                    <i
                      style={{ top: ((h - point[p.y] - 0.5) * 100) / h + '%' }}
                    />
                  </>
                )}
                <b>{p.top}</b>
                <b>{p.bottom}</b>
                <b>{reverse ? p.right : p.left}</b>
                <b>{reverse ? p.left : p.right}</b>
              </div>
            ) : failure ? (
              <button
                className="secondary"
                onClick={() => {
                  error(false);
                  retry(version + 1);
                }}
              >
                Retry template
              </button>
            ) : (
              <span role="status">Verifying image…</span>
            )}
          </div>
          <small>
            Template position · X, Y, Z in mm ·{' '}
            {point.map((v, i) => v - origin[i]).join(', ')} · 1 mm voxels
          </small>
        </div>
        <section className="sheet">
          <h2>Image controls</h2>
          <Slider
            min={1}
            max={dims[p.z]}
            value={index + 1}
            label="Slice"
            unit={' / ' + dims[p.z]}
            onChange={(v) => setIndex(v - 1)}
          />
          <Slider
            min={5}
            max={255}
            value={width}
            label="Window width"
            unit=""
            onChange={windowWidth}
          />
          <Slider
            min={0}
            max={255}
            value={level}
            label="Window level"
            unit=""
            onChange={windowLevel}
          />
          <label>
            <input
              type="checkbox"
              checked={reverse}
              onChange={() => flip(!reverse)}
            />{' '}
            Reverse horizontal axis
          </label>
          <label>
            <input
              type="checkbox"
              checked={guides}
              onChange={() => cross(!guides)}
            />{' '}
            Show crosshair
          </label>
          <button
            className="secondary"
            onClick={() => {
              locate(origin);
              orient(0);
              windowWidth(255);
              windowLevel(128);
              flip(false);
              cross(true);
            }}
          >
            <RotateCcw />
            Reset image
          </button>
          <small>
            Intensity is a rescaled 8-bit signal. The separate 3D atlas is not
            registered to this average.
          </small>
          <button
            className="action"
            onClick={() => go(groups[3].find((a) => a.id === 'Brain'))}
          >
            Inspect brain in 3D
          </button>
          <a
            className="textlink"
            target="_blank"
            rel="noreferrer"
            href="https://github.com/templateflow/tpl-MNI152NLin2009aSym"
          >
            ICBM 152 · Fonov et al. · 2009a ↗
          </a>
          <small>
            © Louis Collins, McGill University · Converted by Nilearn · See
            credits for license
          </small>
        </section>
      </div>
    </div>
  );
}
