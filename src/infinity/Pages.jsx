import { University, Physiology } from './Learning';
import Practice from './Practice';
import React from 'react';
import { LabLinks, Recents } from './Home';
import { systems } from '../lessons';
import { coverage } from '../atlas/manifest.json';
import { evidence } from '../atlas/evidence';
import { readNotebook } from './store';
import { Icon } from '../Guide';
import { ArrowUpRight, ArrowRight } from 'lucide-react';
import './pages.css';
export function Page({ title, kicker, copy, children }) {
  return (
    <div className="page">
      <div className="kicker">{kicker}</div>
      <h1>{title}</h1>
      {copy && <p>{copy}</p>}
      {children}
    </div>
  );
}
function Coverage({ go, groups, show, to }) {
  const [filter, pick] = React.useState('all');
  const total = (f) => coverage.reduce((c, r) => c + r[f], 0);
  return (
    <Page
      title="Scientific coverage"
      kicker="Reference · Inventory v1"
      copy="Mesh counts include subdivisions, paired structures and repeated organelles. The number of unique, expert-verified anatomical entities is unknown."
    >
      <div className="figures">
        {[
          [total('meshes'), 'Mesh records'],
          [groups.flat().filter((x) => x.members).length, 'Assemblies'],
          [total('linked'), 'Linked entries'],
          [2, 'Microscopy specimens'],
        ].map(([count, title]) => (
          <div key={title}>
            <b>{count.toLocaleString('en-US')}</b>
            {title}
          </div>
        ))}
      </div>
      <div className="sheet">
        <div className="titleRow">
          <h2>Model inventory</h2>
          <select
            value={filter}
            aria-label="Coverage filter"
            onChange={(e) => pick(e.target.value)}
          >
            <option value="all">All representations</option>
            <option value="partial">Missing entries</option>
            <option value="derived">Derived anatomy</option>
            <option value="diagram">Schematic</option>
          </select>
        </div>
        <div className="tableScroll">
          <table className="inventory">
            <thead>
              <tr>
                <th>View</th>
                <th>Representation</th>
                <th>Meshes</th>
                <th>Assemblies</th>
                <th>Linked entries</th>
                <th>Missing entries</th>
              </tr>
            </thead>
            <tbody>
              {coverage.map((r, s) => {
                if (
                  (filter === 'partial' && r.linked === r.meshes) ||
                  (filter === 'derived' && s === 11) ||
                  (filter === 'diagram' && s !== 11)
                )
                  return null;
                return (
                  <tr key={s}>
                    <th>
                      <button onClick={() => go(systems[s])}>
                        <Icon s={s} />
                        {systems[s].name}
                        {s === 9 ? ' · M' : s === 12 ? ' · F' : ''}
                      </button>
                    </th>
                    <td>
                      {s === 11
                        ? 'Schematic'
                        : s === 12
                          ? 'HRA v1.2'
                          : 'Adapted atlas'}
                    </td>
                    <td>{r.meshes}</td>
                    <td>{groups[s].length - r.meshes}</td>
                    <td>
                      <meter
                        max={r.meshes}
                        value={r.linked}
                        aria-label={systems[s].name + ' linked entries'}
                      />
                      {r.linked}
                    </td>
                    <td>{r.meshes - r.linked}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <section className="sheet">
        <h2>Additional reference sets</h2>
        <p>
          The main inventory above excludes four separately positioned Human
          Reference Atlas v1.3 organs (56 surfaces), three experimental
          molecular records and an MRI population template. All are separate
          from the two microscopy specimens.
        </p>
        <div className="rowActions">
          <button className="secondary" onClick={() => to('/labs/references')}>
            Compare hearts and kidneys
          </button>
          <button className="secondary" onClick={() => to('/labs/molecular')}>
            Open molecular records
          </button>
        </div>
      </section>
      <button className="textlink" onClick={() => to('/labs/skin')}>
        Skin, hair and nail coverage <ArrowRight />
      </button>
      <h2>Coverage limits</h2>
      <p>
        All medical content is unreviewed. Linked text can describe a broader
        topic. Assemblies reuse existing surfaces. There are no verified
        official curriculum mappings.
      </p>
      <p>
        Shared anatomy uses the same proportions. The reproductive set covers
        the uterus, uterine tubes and ovaries. Missing resources include an
        independent female whole body, pediatric development, full skin and nail
        microanatomy, tooth interiors and matched human renal histology.
      </p>
      <button className="textlink" onClick={() => to('/sources')}>
        Review sources and licenses <ArrowRight />
      </button>
    </Page>
  );
}
function Workspace({
  profile,
  items,
  lookup,
  patch,
  restoreScene,
  go,
  saved,
  to,
  show,
}) {
  const [name, set] = React.useState('');
  const scenes = readNotebook();
  const notes = Object.entries(profile.notes).filter(
    ([k, v]) => lookup.has(k) && v.trim(),
  );
  const bookmarks = saved.map((k) => lookup.get(k)).filter(Boolean);
  return (
    <Page
      kicker="Personal study"
      title="My workspace"
      copy="Your notes, bookmarks, practice results and scenes stay in this browser."
    >
      <div className="figures">
        {[
          [bookmarks.length, 'Bookmarks'],
          [scenes.length, 'Scenes'],
          [profile.sessions.length, 'Sessions'],
          [
            Object.values(profile.queue).filter((q) => q.due <= Date.now())
              .length,
            'Due for review',
          ],
        ].map(([n, v]) => (
          <div key={v}>
            <b>{n}</b>
            {v}
          </div>
        ))}
      </div>
      <div className="titleRow">
        <h2>Recent models</h2>
        {items.length > 0 && (
          <button className="textlink" onClick={() => patch({ recent: [] })}>
            Clear history
          </button>
        )}
      </div>
      {items.length ? (
        <Recents items={items.slice(0, 9)} go={go} />
      ) : (
        <button className="textlink" onClick={() => to('/explorer')}>
          Start exploring <ArrowRight />
        </button>
      )}
      <section className="sheet">
        <h2>Saved study</h2>
        <div className="rowActions">
          <button className="secondary" onClick={() => show('Saved')}>
            View bookmarks
          </button>
          <button className="secondary" onClick={() => to('/dissection')}>
            Dissection notebook
          </button>
          <button className="secondary" onClick={() => to('/assessments')}>
            {profile.active ? 'Resume practice' : 'Practice and review'}
          </button>
        </div>
        {scenes.map((s, i) => (
          <button className="studyRow" key={i} onClick={() => restoreScene(s)}>
            <span>
              {s.title}
              <small>{s.note}</small>
            </span>
            Restore scene
          </button>
        ))}
        {notes.map(([key, v]) => (
          <div className="studyRow" key={key}>
            <button onClick={() => go(lookup.get(key))}>
              {lookup.get(key).name}
            </button>
            <p>{v}</p>
            <button
              onClick={() => {
                if (confirm('Delete note?'))
                  patch({ notes: { ...profile.notes, [key]: '' } });
              }}
            >
              Delete
            </button>
          </div>
        ))}
      </section>
      <section className="sheet">
        <h2>Collections</h2>
        <p>Group the current bookmarks into a reading list.</p>
        <form
          className="rowActions"
          onSubmit={(e) => {
            e.preventDefault();
            if (
              name.trim() &&
              saved.length &&
              profile.collections.length < 40
            ) {
              patch({
                collections: [
                  ...profile.collections,
                  { title: name.trim(), keys: saved.slice(0, 200) },
                ],
              });
              set('');
            }
          }}
        >
          <input
            aria-label="Collection title"
            placeholder="Collection title"
            value={name}
            maxLength={50}
            onChange={(e) => set(e.target.value)}
          />
          <button
            className="action"
            disabled={
              !name.trim() || !saved.length || profile.collections.length >= 40
            }
          >
            Group {Math.min(saved.length, 200)} bookmarks
          </button>
        </form>
        {profile.collections.map((c, i) => (
          <section key={i}>
            <div className="titleRow">
              <h3>{c.title}</h3>
              <button
                className="textlink"
                onClick={() => {
                  if (confirm('Delete this collection?'))
                    patch({
                      collections: profile.collections.filter((x) => x !== c),
                    });
                }}
              >
                Delete
              </button>
            </div>
            <Recents
              items={c.keys.map((k) => lookup.get(k)).filter(Boolean)}
              go={go}
            />
          </section>
        ))}
      </section>
      {profile.sessions.length > 0 && (
        <div className="sheet">
          <h2>Practice history</h2>
          {profile.sessions.map((s) => (
            <div className="studyRow" key={s.at}>
              {new Date(s.at).toLocaleString()}
              <span>{s.mode}</span>
              <b>
                {s.score} / {s.total}
              </b>
            </div>
          ))}
        </div>
      )}
      <div className="rowActions">
        <a
          download="anatomia-study.json"
          className="textlink"
          href={
            'data:application/json;charset=utf-8,' +
            encodeURIComponent(JSON.stringify(profile))
          }
        >
          Export study data
        </a>
        <button
          className="textlink"
          onClick={() => {
            if (
              confirm(
                'Delete notes, collections, history and practice? Bookmarks and scenes are managed separately.',
              )
            )
              patch({
                recent: [],
                sessions: [],
                active: null,
                queue: {},
                notes: {},
                results: [],
                collections: [],
              });
          }}
        >
          Clear study data
        </button>
      </div>
    </Page>
  );
}
const readings = {
  skin: React.lazy(() =>
    import('../labs/Study').then((m) => ({ default: m.Skin })),
  ),
  pathology: React.lazy(() =>
    import('../labs/Study').then((m) => ({ default: m.Pathology })),
  ),
  embryology: React.lazy(() =>
    import('../labs/Study').then((m) => ({ default: m.Embryology })),
  ),
};
const Radiology = React.lazy(() => import('../labs/Radiology'));
const Reference = React.lazy(() => import('../labs/Reference'));
const Molecular = React.lazy(() => import('../labs/Molecular'));
export default function Pages(props) {
  const { path, show, to } = props;
  if (['/labs/skin', '/labs/pathology', '/labs/embryology'].includes(path)) {
    const Lesson = readings[path.split('/')[2]];
    return <Lesson {...props} />;
  }
  if (path === '/labs/radiology') return <Radiology {...props} />;
  if (path === '/labs/references') return <Reference {...props} />;
  if (path === '/labs/molecular') return <Molecular {...props} />;
  if (path === '/university') return <University {...props} />;
  if (path === '/labs/physiology') return <Physiology {...props} />;
  if (path === '/assessments') return <Practice {...props} />;
  if (path === '/labs')
    return (
      <Page
        kicker="Interactive learning"
        title="Biology labs"
        copy="Choose a dataset or a guided activity. Each lab identifies which observations come from a specimen and which come from a teaching model."
      >
        <LabLinks to={to} />
      </Page>
    );
  if (path === '/coverage') return <Coverage {...props} />;
  if (path === '/workspace') return <Workspace {...props} />;
  if (path === '/sources')
    return (
      <Page
        title="Scientific sources"
        kicker="Reference"
        copy="All clinical mappings await qualified review. Some third-party models have noncommercial restrictions."
      >
        <div className="rowActions">
          <button className="action" onClick={() => show('Credits')}>
            Credits and licenses
          </button>
          <button className="secondary" onClick={() => show('About')}>
            About this build
          </button>
        </div>
        {Object.values(evidence).map((e) => (
          <section className="sheet" key={e.label}>
            <h2>{e.label}</h2>
            <b>
              {e.version} · {e.rights}
            </b>
            <p>{e.limit}</p>
            <a
              className="textlink"
              href={e.url}
              rel="noreferrer"
              target="_blank"
            >
              Publisher record <ArrowUpRight />
            </a>
          </section>
        ))}
        <section className="sheet">
          <h2>ICBM 152 · T1 MRI population template</h2>
          <p>
            Fonov et al. · 2009a · 1 mm resolution. Nilearn distributed this
            skull-stripped and intensity-scaled file. Anatomia preserves each
            stored voxel. The MNI permission notice is included with the
            credits.
          </p>
          <a
            className="textlink"
            target="_blank"
            rel="noreferrer"
            href="https://github.com/nilearn/nilearn/blob/5fda1b5e3d90f3171f7f99715c1d669d8178708a/nilearn/datasets/data/mni_icbm152_t1_tal_nlin_sym_09a_converted.nii.gz"
          >
            Source NIfTI file ↗
          </a>
        </section>
        <section className="sheet">
          <h2>Human Reference Atlas · Paired organs</h2>
          <b>v1.3 · Kristen Browne and Heidi Schlehlein, 2024 · CC BY 4.0</b>
          <p>
            Four independent Visible Human organ references. Project adaptations
            apply the source transforms, quantize vertices and group surfaces by
            the published ontology crosswalk. Kidney papillae are withheld
            pending reconciliation of metadata.
          </p>
          <button className="textlink" onClick={() => to('/labs/references')}>
            Inspect models and DOIs
          </button>
        </section>
        <section className="sheet">
          <h2>Protein Data Bank · CC0</h2>
          <p>
            4HHB human deoxyhemoglobin, 1BNA synthetic DNA and 1EHZ yeast
            transfer RNA. See Molecular Lab for structure records and primary
            papers.
          </p>
          <button className="textlink" onClick={() => to('/labs/molecular')}>
            Open 3Dmol.js viewer
          </button>
          <a
            className="textlink"
            target="_blank"
            rel="noreferrer"
            href="https://www.wwpdb.org/about/usage-policies"
          >
            wwPDB data usage policy ↗
          </a>
        </section>
        <section className="sheet">
          <h2>Microscopy · CC0</h2>
          <p>
            Genevieve Buckley’s mouse kidney stack and David Root’s human cell
            field are separate specimens. Sample intensities are preserved.
          </p>
          <a
            href="https://github.com/scikit-image/scikit-image/blob/v0.24.0/skimage/data/_fetchers.py"
            className="textlink"
            target="_blank"
            rel="noreferrer"
          >
            scikit-image v0.24.0 <ArrowUpRight />
          </a>
        </section>
      </Page>
    );
  return (
    <Page title="Find your study area" kicker="Anatomia">
      <button className="action" onClick={() => to('/')}>
        Return home
      </button>
    </Page>
  );
}
