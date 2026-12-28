import { studyAction } from './infinity/commands';
import { systemKey } from './atlas/catalog';
import manifest from './atlas/manifest.json';
import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  X,
  Check,
  Bookmark,
  ArrowRight,
  Brain,
  ArrowUpRight,
} from 'lucide-react';
import { systems } from './lessons';
import { Icon, List, matches, Tool, Out, yt } from './Guide';

export function Dialog({ title, close, children, wide }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
    ref.current.querySelector('input')?.focus();
  }, []);
  return (
    <dialog
      ref={ref}
      className={wide ? 'wide' : ''}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      aria-label={title}
    >
      <div>
        <div className="line">
          <h2>{title}</h2>
          <Tool title="Close" onClick={close}>
            <X />
          </Tool>
        </div>
        {children}
      </div>
    </dialog>
  );
}
function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function Quiz({ go }) {
  const [questions] = useState(() =>
    shuffle(systems)
      .slice(0, 5)
      .map((q) => ({ ...q, choices: shuffle(q.answers) })),
  );
  const [index, next] = useState(0),
    [score, set] = useState(0),
    [choice, pick] = useState('');
  const q = questions[index];
  return !q ? (
    <section className="quiz">
      <Brain size={40} />
      <h2>You scored {score} out of 5</h2>
      <p>Review any of the five topics in 3D.</p>
      {questions.map((a) => (
        <button className="answer" key={a.s} onClick={() => go(a)}>
          <Icon s={a.s} />
          {a.title}
          {a.s === 9 ? ' · Male' : a.s === 12 ? ' · Female' : ''}
          <ArrowRight />
        </button>
      ))}
      <button
        className="primary"
        onClick={() => {
          set(0);
          next(0);
        }}
      >
        Try again
      </button>
    </section>
  ) : (
    <section className="quiz">
      <small>
        Question {index + 1} of 5 · {q.title}
      </small>
      <h2>{q.question}</h2>
      {q.choices.map((item) => (
        <button
          key={item}
          disabled={!!choice}
          className={
            'answer ' +
            (!choice
              ? ''
              : item === q.answers[0]
                ? 'correct'
                : item === choice
                  ? 'wrong'
                  : '')
          }
          onClick={() => {
            pick(item);
            if (item === q.answers[0]) set(score + 1);
          }}
        >
          {item}
          {choice && item === q.answers[0] && <Check />}
        </button>
      ))}
      {choice && (
        <>
          <p>
            {choice === q.answers[0]
              ? 'Correct!'
              : 'The answer is ' + q.answers[0].toLowerCase() + '.'}{' '}
            {q.intro}
          </p>
          <button
            className="primary"
            onClick={() => {
              next(index + 1);
              pick('');
            }}
          >
            {index === 4 ? 'See score' : 'Next question'}
            <ArrowRight />
          </button>
        </>
      )}
    </section>
  );
}
function Credits() {
  return (
    <section className="text">
      <p>
        Built by Sumit Jagtap. Figures are simplified, with artistic colors,
        selective cutaways and approximate proportions. This is an educational
        atlas, not a diagnostic tool.
      </p>
      <p>Founder and creator · Sumit Suresh Jagtap Patil</p>
      <h3>Geometry and definitions</h3>
      <Out
        href={
          import.meta.env.MODE === 'standalone'
            ? globalThis.anatomiaCredits
            : import.meta.env.BASE_URL + 'credits.txt'
        }
      >
        Full attributions and reuse terms
      </Out>
      <Out href="https://github.com/Z-Anatomy/Models-of-human-anatomy">
        Z-Anatomy · CC BY-SA 4.0
      </Out>
      <Out href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/">
        BodyParts3D · CC BY-SA 2.1 Japan
      </Out>
      <Out href="https://humanatlas.io/3d-reference-library">
        Human Reference Atlas · CC BY 4.0
      </Out>
      <p>
        Adapted Z-Anatomy entries include material from Wikipedia contributors.
        See the Sources tab on individual structures for article links where
        supplied. Additional restrictions apply to some third-party meshes.
      </p>
      <Out href="https://openstax.org/details/books/anatomy-and-physiology-2e">
        OpenStax · Anatomy and Physiology 2e
      </Out>
      <Out href="https://sumitjagtap.dev">Sumit Jagtap · Portfolio</Out>
    </section>
  );
}
export default function Dialogs({
  modal,
  close,
  groups,
  go,
  saved,
  show,
  clearSaved,
  part,
  run,
}) {
  const [q, filter] = useState('');
  if (modal.s != null)
    return (
      <Dialog title={modal.video} close={close} wide>
        {modal.id && (
          <iframe
            title={modal.video}
            allow="fullscreen; autoplay; encrypted-media"
            allowFullScreen
            src={
              'https://www.youtube-nocookie.com/embed/' +
              modal.id +
              '?autoplay=1'
            }
          />
        )}
        <Out
          href={
            modal.id
              ? 'https://www.youtube.com/watch?v=' + modal.id
              : yt('Crash Course ' + modal.video)
          }
        >
          Open lesson on YouTube
        </Out>
        <Out href={yt(modal.title)}>Find other video lessons</Out>
      </Dialog>
    );
  const library = modal === 'Library',
    search = library || modal === 'Search';
  const command = search && q ? studyAction(q, groups, part) : null;
  const items = [...systems, ...groups.flat()].filter((a) => matches(a, q));
  const score = (a) =>
    a.name.toLowerCase() === q.trim().toLowerCase()
      ? 0
      : a.members
        ? 1
        : a.title
          ? 2
          : 3;
  if (q) items.sort((a, b) => score(a) - score(b));
  const entries = saved
    .map(
      (k) =>
        systems.find((a) => systemKey(a.s) === k) ||
        groups.flat().find((a) => a.key === k),
    )
    .filter(Boolean);
  return (
    <Dialog title={modal} wide={library} close={close}>
      {search && (
        <>
          <label className="filter">
            <Search size={18} />
            <input
              type="search"
              value={q}
              onChange={(e) => filter(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  if (command) run(command.action);
                  else if (items.length) go(items[0]);
                }
              }}
              aria-label="Search the atlas or enter a command"
              placeholder="Search anatomy or type a command"
            />
          </label>
          {command ? (
            <button className="primary" onClick={() => run(command.action)}>
              {command.title} <ArrowRight />
            </button>
          ) : !q && !library ? (
            <details className="localCommands">
              <summary>Study commands · local shortcuts</summary>
              <p>
                Use exact names and include a side for paired structures. Select
                a shortcut to run it.
              </p>
              {[
                'Show the heart',
                'Isolate the left kidney',
                'Compare heart and brain',
                'Start a quiz',
                ...(part
                  ? [
                      'Explain this organ',
                      'Open lesson',
                      'Show vessels',
                      'Show microscopy',
                    ]
                  : []),
              ].map((t) => {
                const c = studyAction(t, groups, part);
                return (
                  c && (
                    <button
                      className="textlink"
                      key={t}
                      onClick={() => run(c.action)}
                    >
                      {t} <ArrowRight size={14} />
                    </button>
                  )
                );
              })}
            </details>
          ) : null}
          {command ? null : !q && library ? (
            <div className="tiles">
              {systems.map((a) => (
                <button key={a.s} onClick={() => go(a)}>
                  <Icon s={a.s} />
                  <strong>{a.title}</strong>
                  <small>
                    {a.s === 12 ? 'Female · ' : a.s === 9 ? 'Male · ' : ''}
                    {groups[a.s]?.length} structures
                  </small>
                </button>
              ))}
            </div>
          ) : (
            <>
              <small>
                {q ? items.length + ' results' : 'Suggested topics'}
              </small>
              <List
                items={
                  q
                    ? items
                    : [
                        systems[0],
                        systems[1],
                        systems[3],
                        systems[11],
                        systems[13],
                      ]
                }
                go={go}
              />
            </>
          )}
        </>
      )}
      {modal === 'Saved' &&
        (entries.length ? (
          <List items={entries} go={go} />
        ) : (
          <div className="empty">
            <Bookmark />
            <h3>No bookmarks yet</h3>
            <p>
              Use the bookmark in a guide to save a system or structure on this
              device.
            </p>
            <button className="primary" onClick={close}>
              Explore anatomy
            </button>
          </div>
        ))}
      {modal === 'Saved' && saved.length > 0 && (
        <div className="savedActions">
          <a
            href={
              'data:application/json;charset=utf-8,' +
              encodeURIComponent(JSON.stringify(saved, null, 2))
            }
            download="anatomia-bookmarks.json"
          >
            Export bookmarks
          </a>
          <button
            onClick={() => {
              if (confirm('Remove all bookmarks in this browser?')) {
                try {
                  localStorage.removeItem('anatomia-saved');
                  clearSaved([]);
                } catch {
                  alert('Browser storage is unavailable.');
                }
              }
            }}
          >
            Clear bookmarks
          </button>
        </div>
      )}
      {modal === 'Coverage' && (
        <section className="coverage">
          <p>
            {manifest.coverage
              .reduce((n, r) => n + r.meshes, 0)
              .toLocaleString('en-US')}{' '}
            meshes across {groups.length} views. Linked entries can describe
            broader structures. All mappings await expert review.
          </p>
          <table>
            <thead>
              <tr>
                <th>View</th>
                <th>Meshes</th>
                <th>Groups</th>
                <th>Linked</th>
              </tr>
            </thead>
            <tbody>
              {manifest.coverage.map((row, i) => (
                <tr key={i}>
                  <th>
                    <button onClick={() => go(systems[i])}>
                      {systems[i].name}
                      {i === 12 ? ' · F' : i === 9 ? ' · M' : ''}
                    </button>
                  </th>
                  <td>{row.meshes}</td>
                  <td>{groups[i].length - row.meshes}</td>
                  <td>{row.linked}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Groups reuse meshes. Totals include subdivisions and repeated
            organelles. Unique verified structures are unknown. No official
            curriculum mappings are verified.
          </p>
          <p>
            Female reproductive organs have separate reference models. Reference
            anatomy also includes paired hearts and left kidneys. Shared anatomy
            uses one base. No independent pediatric, fetal or whole female
            reference is included.
          </p>
          <p>
            Labs include 28 tooth surfaces from the skeletal index and two
            independent microscopy specimens. The 16-plane kidney scan is from a
            mouse. The human cell field is a separate grayscale sample.
          </p>
          <button onClick={() => show('Credits')}>Sources and rights</button>
        </section>
      )}
      {modal === 'Quizzes' && <Quiz go={go} />}
      {modal === 'Credits' && <Credits />}
      {modal === 'Explorer help' && (
        <section className="text">
          <h3>Move around the model</h3>
          <p>
            Drag to rotate. Scroll or pinch to zoom. Select the hand tool or
            hold Shift while dragging to pan. Focus the model and use arrow keys
            to rotate, + or − to zoom, and Home to reset.
          </p>
          <h3>Study a structure</h3>
          <p>
            Click a label or a surface to read its guide. Use Isolate to see the
            part from every side. Open Structures or press / to find hidden
            parts. Use the eye beside another system to overlay it.
          </p>
          <h3>Studying across scales</h3>
          <p>
            Open Labs to compare human anatomy with mouse kidney tissue, inspect
            human cells in mitosis or select a permanent tooth. Choose the
            scissors for camera presets and sections. Notebook stores views and
            notes in this browser.
          </p>
          <h3>Male and female views</h3>
          <p>
            The views share a base atlas. Female mode uses separate Human
            Reference Atlas models for the uterus, uterine tubes and ovaries.
            Separate female and male heart and left kidney references are
            available in Biology Labs. The atlas does not cover every variation
            or structure.
          </p>
          <button className="back" onClick={() => show('Credits')}>
            Credits and licenses <ArrowUpRight size={16} />
          </button>
        </section>
      )}
    </Dialog>
  );
}
