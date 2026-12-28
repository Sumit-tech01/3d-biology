import { useRef, useState, useEffect, useMemo } from 'react';
import { Clock, Scan, Rotate3d } from 'lucide-react';
import Viewer from '../Viewer';
import { initial } from '../studio/scene';
import { questions } from './questions';
import { reviewed } from './store';
const empty = [];
function mix(items) {
  const list = items.slice();
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
export default function Practice({ groups, profile, patch, go, to }) {
  const bank = useMemo(() => questions(groups), [groups]);
  const [topic, select] = useState('Mixed'),
    [timed, timer] = useState(false),
    [seen, flip] = useState(false);
  const [clock, time] = useState(Date.now),
    [finished, finish] = useState(null);
  const controls = useRef();
  const [ready, loaded] = useState(null);
  const session = profile.active;
  const matches = bank.filter((q) => topic === 'Mixed' || q.topic === topic);
  const get = (key) => bank.find((q) => q.item.key === key);
  const pending = matches.filter(
    (q) => profile.queue[q.item.key]?.due <= Date.now(),
  );
  const mistakes = matches.filter((q) => profile.queue[q.item.key]?.step === 0);
  const index = session?.answers.length ?? 0;
  const current = get(session?.ids[index]);
  const choices = useMemo(
    () =>
      current
        ? mix([
            current,
            ...mix(
              bank.filter((q) => q !== current && current.topic === q.topic),
            ).slice(0, 3),
          ])
        : [],
    [current, bank],
  );
  const flash = session?.mode === 'Flashcards';
  function start(mode, pool = matches) {
    const ids = mix(pool)
      .slice(0, 5)
      .map((q) => q.item.key);
    loaded(null);
    flip(false);
    finish(null);
    patch({
      active: {
        mode,
        ids,
        timed: mode === 'Spotter' && timed,
        answers: [],
        deadline: 0,
      },
    });
  }
  function answer(choice) {
    const at = Date.now();
    const expired =
      session.timed && session.deadline > 0 && at >= session.deadline;
    const result = {
      at,
      id: current.item.key,
      correct: !expired && choice === current.item.key,
      choice: expired ? 'Time expired' : get(choice)?.item.name || choice,
    };
    const answers = [...session.answers, result];
    const next = { ...session, answers, deadline: 0 };
    const complete = answers.length === session.ids.length;
    const progress = reviewed(profile, result);
    if (complete) {
      const score = answers.filter((r) => r.correct).length;
      progress.sessions = [
        { at, mode: session.mode, score, total: answers.length },
        ...profile.sessions,
      ].slice(0, 50);
      finish(next);
    }
    patch({ ...progress, active: complete ? null : next });
    loaded(null);
    flip(false);
  }
  useEffect(() => {
    if (!session?.timed || !session.deadline || !current) return;
    const tick = () => {
      const now = Date.now();
      time(now);
      if (now >= session.deadline) answer('Time expired');
    };
    const handle = setInterval(tick, 250);
    return () => clearInterval(handle);
  }, [session, current]);
  if (finished)
    return (
      <div className="page">
        <div className="kicker">Session complete</div>
        <h1>
          {finished.answers.filter((a) => a.correct).length} /{' '}
          {finished.ids.length} correct
        </h1>
        <div className="rowActions">
          <button className="action" onClick={() => finish(null)}>
            New session
          </button>
          <button className="secondary" onClick={() => to('/workspace')}>
            Study history
          </button>
        </div>
        {finished.answers.map((r) => {
          const q = get(r.id);
          return (
            <section className="sheet" key={r.id}>
              <div className="kicker">
                {r.correct ? 'Correct' : 'Review · ' + r.choice}
              </div>
              <h2>{q.item.name}</h2>
              <p>{q.why}</p>
              <div className="rowActions">
                <button className="textlink" onClick={() => go(q.item)}>
                  Inspect in 3D
                </button>
                <a
                  className="textlink"
                  href={q.source}
                  target="_blank"
                  rel="noreferrer"
                >
                  OpenStax A&amp;P 2e ↗
                </a>
              </div>
            </section>
          );
        })}
      </div>
    );
  if (!session)
    return (
      <div className="page">
        <div className="kicker">Assessments</div>
        <h1>3D identification</h1>
        <p>
          Rotate each unlabelled model to identify the structure. Study up to
          five models per session. Return here to resume an unfinished set.
        </p>
        <section className="sheet">
          <div className="titleRow">
            <h2>Practice settings</h2>
            <select
              aria-label="Topic"
              value={topic}
              onChange={(e) => select(e.target.value)}
            >
              {['Mixed', 'Trunk', 'Skeleton', 'Head'].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <p>
            {matches.length} models available · Original prompts · Unreviewed
          </p>
          <label>
            <input
              type="checkbox"
              checked={timed}
              onChange={(e) => timer(e.target.checked)}
            />{' '}
            Timed spotter · 30 seconds per model, including time away
          </label>
          <div className="rowActions">
            <button className="action" onClick={() => start('Spotter')}>
              <Scan />
              Start 3D spotter
            </button>
            <button className="secondary" onClick={() => start('Flashcards')}>
              Flashcards
            </button>
          </div>
        </section>
        <section className="sheet">
          <h2>Adaptive review</h2>
          <p>
            Missed items return after ten minutes. Correct answers extend the
            interval to 1, 3, 7, 14 and then 30 days. Review recent mistakes
            early at any time.
          </p>
          <div className="rowActions">
            <button
              className="secondary"
              disabled={!pending.length}
              onClick={() => start('Review', pending)}
            >
              Due now · {pending.length}
            </button>
            <button
              className="secondary"
              disabled={!mistakes.length}
              onClick={() => start('Review', mistakes)}
            >
              Review mistakes · {mistakes.length}
            </button>
          </div>
        </section>
      </div>
    );
  if (!current)
    return (
      <div className="page">
        <h2>Model unavailable for this session</h2>
        <button onClick={() => patch({ active: null })}>Clear session</button>
      </div>
    );
  const item = current.item;
  return (
    <div className="page practice">
      <div className="titleRow">
        <div className="kicker">
          {session.mode} · {index + 1} of {session.ids.length}
        </div>
        {session.timed && (
          <strong>
            <Clock size={15} />{' '}
            {session.deadline
              ? Math.max(0, Math.ceil((session.deadline - clock) / 1000))
              : 30}
            s
          </strong>
        )}
        <button className="textlink" onClick={() => to('/workspace')}>
          Save and exit
        </button>
        <button
          onClick={() => {
            if (
              confirm(
                'End practice now? Submitted responses stay in your review queue.',
              )
            )
              patch({ active: null });
          }}
        >
          End session
        </button>
      </div>
      <h1>Identify this structure</h1>
      <div className="exam">
        <div className="modelView">
          <Viewer
            key={item.key}
            controls={controls}
            onReady={() => {
              loaded(item.key);
              if (session.timed && !session.deadline) {
                const now = Date.now();
                time(now);
                patch({ active: { ...session, deadline: now + 30000 } });
              }
            }}
            system={item.s}
            only={item}
            part={item}
            layers={empty}
            labels={false}
            mode="rotate"
            sex="Male"
            display={initial}
            choose={() => {}}
          />
          <div className="spinHelp">
            <Rotate3d />
            Drag to rotate
          </div>
        </div>
        <section className="sheet">
          {flash ? (
            seen ? (
              <>
                <h2>{item.name}</h2>
                <p>{current.why}</p>
                <button className="action" onClick={() => answer(item.key)}>
                  Recalled
                </button>
                <button className="secondary" onClick={() => answer('Missed')}>
                  Needs work
                </button>
              </>
            ) : (
              <button
                disabled={ready !== current.item.key}
                className="action"
                onClick={() => flip(true)}
              >
                Reveal answer
              </button>
            )
          ) : (
            <>
              <h2>Choose one answer</h2>
              {choices.map(({ item }, i) => (
                <button
                  disabled={ready !== current.item.key}
                  className="secondary choice"
                  key={item.key}
                  onClick={() => answer(item.key)}
                >
                  <b>{'ABCD'[i]}</b>
                  {item.name}
                </button>
              ))}
            </>
          )}
          <small>
            Answers save automatically. Review explanations and sources at the
            end.
          </small>
        </section>
      </div>
    </div>
  );
}
