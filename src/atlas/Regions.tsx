import { useState } from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import type { RecordRef } from './catalog';
export function Regions({
  groups,
  go,
  female,
  initialRegion,
}: {
  groups: RecordRef[][];
  go: (a: RecordRef) => void;
  female: boolean;
  initialRegion?: string;
}) {
  const [selected, pick] = useState(initialRegion || ''),
    [q, set] = useState(''),
    [limit, more] = useState(45);
  const byName: Record<string, RecordRef[]> = Object.create(null);
  for (const a of groups.flat()) {
    const label = a.region
      ?.replace(/^(Right|Left) /, '')
      .replace('Female pelvis', 'Pelvis')
      .toLowerCase();
    if (!label || a.s === 11 || a.s === (female ? 9 : 12)) continue;
    (byName[label] ??= []).push(a);
  }
  const results = (byName[selected] || []).filter((x) =>
    (x.name + ' ' + x.side).toLowerCase().includes(q.toLowerCase().trim()),
  );
  return (
    <div className="regions systemScroll">
      {selected ? (
        <>
          <button
            className="regionBack"
            onClick={() => {
              pick('');
              set('');
              more(45);
            }}
          >
            <ArrowLeft />
            {selected}
          </button>
          <input
            aria-label="Filter region"
            placeholder="Filter structures"
            value={q}
            onChange={(e) => set(e.target.value)}
          />
          <small>{results.length} matching records</small>
          {results.slice(0, limit).map((a) => (
            <button key={a.key} onClick={() => go(a)}>
              <span>
                {a.name}
                {a.side && <small>{a.side}</small>}
              </span>
              <ChevronRight />
            </button>
          ))}
          {results.length > limit && (
            <button onClick={() => more(limit + 45)}>Show more</button>
          )}
        </>
      ) : (
        Object.keys(byName)
          .sort()
          .map((key) => (
            <button key={key} onClick={() => pick(key)}>
              <span>{key}</span>
              {byName[key].length}
              <ChevronRight />
            </button>
          ))
      )}
    </div>
  );
}
