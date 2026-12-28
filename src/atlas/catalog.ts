import { z } from 'zod';
export const systemIds = [
  'muscle',
  'skeleton',
  'vessels',
  'neural',
  'respiratory',
  'digestive',
  'urinary',
  'lymph',
  'endocrine',
  'male-reproductive',
  'joints',
  'cell',
  'female-reproductive',
  'surface',
] as const;
export const reviewStates = [
  'Unreviewed',
  'Source validated',
  'Expert review pending',
  'Expert reviewed',
  'Correction required',
] as const;
const ordinal = z.number().int().min(0).max(998);
const text = z.string().min(1).max(240);
const row = z.tuple([
  text,
  z.number().int().positive().max(65535),
  z.number().int().positive().multipleOf(3),
  z.array(z.string().regex(/^[0-9a-f]{6}$/i)).nonempty(),
  text.nullable(),
  z.array(ordinal).max(3),
]);
const indexSchema = z
  .array(z.array(row).nonempty().max(999))
  .length(systemIds.length);
const assemblySchema = z.array(
  z.tuple([ordinal, text, z.array(ordinal).nonempty()]),
);
export const articleSchema = z.record(
  z.string(),
  z.tuple([
    z.string(),
    z
      .string()
      .regex(/^https?:\/\/en\.wikipedia\.org\/wiki\//)
      .nullable(),
    z.string(),
  ]),
);
export const localKey = (s: number, id: string, kind = 'mesh') =>
  'anatomia:' + systemIds[s] + ':' + kind + ':' + encodeURIComponent(id);
export const systemKey = (s: number) => 'anatomia:system:' + systemIds[s];
export type RecordRef = {
  s: number;
  i: number;
  id: string;
  key: string;
  name: string;
  side: string;
  region: string | null;
  members?: number[];
  nearby: number[];
  n: number;
  m: number;
  palette: string[];
  review: (typeof reviewStates)[number];
};
export function catalog(input: unknown, assemblies: unknown): RecordRef[][] {
  const seen = new Set<string>();
  function unique(key: string) {
    if (seen.has(key)) throw Error('Duplicate identifier');
    seen.add(key);
    return key;
  }
  function valid(list: number[], length: number, i = -1) {
    if (
      new Set(list).size !== list.length ||
      list.some((v) => v >= length || v === i)
    )
      throw Error('Invalid reference');
  }
  const groups = indexSchema.parse(input).map((rows, s) =>
    rows.map(([id, n, m, palette, region, nearby], i): RecordRef => {
      valid(nearby, rows.length, i);
      return {
        id,
        n,
        m,
        palette,
        region,
        nearby,
        i,
        s,
        key: unique(localKey(s, id)),
        review: 'Unreviewed',
        name: id
          .replace(/\.(l|r)$/, '')
          .trim()
          .replace(/^\((.*)\)$/, '$1')
          .replaceAll('*', '')
          .replace(/\s+\d+$/g, s === 11 ? '' : '$&'),
        side: id.endsWith('.r') ? 'Right' : id.endsWith('.l') ? 'Left' : '',
      };
    }),
  );
  const lengths = groups.map((g) => g.length);
  for (const [s, id, members] of assemblySchema.parse(assemblies)) {
    if (!groups[s]) throw Error('Unknown system');
    valid(members, lengths[s]);
    groups[s].push({
      id,
      s,
      i: groups[s].length,
      key: unique(localKey(s, id, 'assembly')),
      name: id,
      side: '',
      members,
      review: 'Unreviewed',
      region: null,
      nearby: [],
      palette: [],
      n: 0,
      m: 0,
    });
  }
  return groups;
}
export function migrate(raw: unknown, groups: RecordRef[][]) {
  if (!Array.isArray(raw)) return [];
  const valid = new Set([
    ...groups.flat().map((x) => x.key),
    ...groups.map((_, s) => systemKey(s)),
  ]);
  const result = new Set<string>();
  for (const ref of raw) {
    if (typeof ref !== 'string') continue;
    const [s, i] = ref.split(':').map(Number);
    const key = /^\d+:\d+$/.test(ref)
      ? groups[s]?.[i]?.key
      : /^\d+$/.test(ref)
        ? systemKey(s)
        : ref;
    if (valid.has(key)) result.add(key);
  }
  return [...result];
}
export function toothCode(id: string) {
  const match =
    /^(Upper|Lower) (medial incisor|lateral incisor|canine|first premolar|second premolar|first molar tooth|second molar tooth)\.([lr])$/.exec(
      id,
    );
  if (!match) return null;
  const q =
    match[1] === 'Upper'
      ? match[3] === 'r'
        ? 1
        : 2
      : match[3] === 'r'
        ? 4
        : 3;
  return (
    String(q) +
    ([
      'medial incisor',
      'lateral incisor',
      'canine',
      'first premolar',
      'second premolar',
      'first molar tooth',
      'second molar tooth',
    ].indexOf(match[2]) +
      1)
  );
}
