import { useMemo, useRef, useState } from 'react';
import { Link, Unlink, RotateCcw } from 'lucide-react';
import Viewer from '../Viewer';
import { initial } from '../studio/scene';
import registry from './reference-index.json';
const none = [];
export default function Reference({ to }) {
  const [organ, choose] = useState(0),
    [term, select] = useState(''),
    [linked, toggle] = useState(true);
  const female = useRef(),
    male = useRef();
  const sources = registry.slice(organ, organ + 2);
  const terms = new Map(sources[0].parts.map((p) => [p.term, p.name]));
  const targets = useMemo(
    () =>
      registry
        .slice(organ, organ + 2)
        .map((o) =>
          term
            ? {
                members: o.parts.filter((x) => x.term === term).map((x) => x.i),
                s: o.s,
              }
            : null,
        ),
    [organ, term],
  );
  return (
    <div className="page comparison references">
      <div className="kicker">Human Reference Atlas · v1.3 · CC BY 4.0</div>
      <div className="titleRow">
        <h1>Reference anatomy</h1>
        <select
          aria-label="Reference organ"
          value={organ}
          onChange={(e) => {
            choose(Number(e.target.value));
            select('');
          }}
        >
          <option value={0}>Heart</option>
          <option value={2}>Left kidney</option>
        </select>
        <select
          aria-label="Reference structure"
          value={term}
          onChange={(e) => select(e.target.value)}
        >
          <option value="">All included surfaces</option>
          {Array.from(terms, ([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        <button
          className="secondary"
          onClick={() => {
            female.current?.reset();
            male.current?.reset();
          }}
        >
          <RotateCcw />
          Reset
        </button>
        <button
          className={linked ? 'action' : 'secondary'}
          aria-pressed={linked}
          onClick={() => {
            if (!linked) male.current?.sync(female.current?.snapshot());
            toggle(!linked);
          }}
        >
          {linked ? <Link /> : <Unlink />}Link cameras
        </button>
      </div>
      <div className="compareGrid">
        {sources.map((m, i) => (
          <section className="comparePane" key={m.name}>
            <div>
              <strong>
                {i ? 'Male' : 'Female'} · {organ ? 'Left kidney' : 'Heart'}
              </strong>
              <small>
                {targets[i]?.members.length || m.parts.length} surfaces
              </small>
            </div>
            <div className="modelView">
              <Viewer
                controls={i ? male : female}
                system={m.s}
                sex={i ? 'Male' : 'Female'}
                only={targets[i]}
                display={initial}
                layers={none}
                mode="rotate"
                labels={false}
                choose={(item) => select(item?.term ?? '')}
                onCamera={(pose) => {
                  if (linked) (i ? female : male).current?.sync(pose);
                }}
              />
            </div>
            <a
              className="textlink"
              href={m.doi}
              target="_blank"
              rel="noreferrer"
            >
              Browne &amp; Schlehlein (2024) · {m.doi.split('/').pop()} ↗
            </a>
          </section>
        ))}
      </div>
      <p>
        {term ? (
          <strong>
            {terms.get(term)} · {term}.{' '}
          </strong>
        ) : (
          'Select a surface to isolate its mapped counterparts. '
        )}
        These independent Visible Human examples are fitted separately.
        Differences between two reference subjects cannot establish population
        differences.{' '}
        {organ === 2 &&
          'Papillae withheld because the source notes conflict with the mesh labels.'}{' '}
        <button className="textlink" onClick={() => to('/sources')}>
          Adaptations and sources
        </button>
      </p>
    </div>
  );
}
