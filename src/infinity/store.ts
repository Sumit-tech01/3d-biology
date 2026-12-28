import { z } from 'zod';
import { notebook, sceneSchema } from '../studio/scene.ts';
import { systemKey, type RecordRef } from '../atlas/catalog.ts';

const identifier = z.string().min(1).max(1600);
const attempt = z.object({
  id: identifier,
  choice: z.string().max(240),
  correct: z.boolean(),
  at: z.number(),
});
export const session = z.object({
  ids: z.array(identifier).min(1).max(15),
  mode: z.enum(['Spotter', 'Flashcards', 'Review']),
  timed: z.boolean(),
  answers: z.array(attempt).max(15),
  deadline: z.number(),
});
const entry = z.object({ key: identifier, at: z.number() });
const profile = z.object({
  recent: z.array(entry).max(25).default([]),
  notes: z.record(identifier, z.string().max(3000)).default({}),
  results: z.array(attempt).max(500).default([]),
  active: session.nullable().default(null),
  sessions: z
    .array(
      z.object({
        at: z.number(),
        mode: z.string(),
        score: z.number(),
        total: z.number(),
      }),
    )
    .max(50)
    .default([]),
  queue: z
    .record(identifier, z.object({ step: z.number(), due: z.number() }))
    .default({}),
  collections: z
    .array(
      z.object({
        title: z.string().min(1).max(50),
        keys: z.array(identifier).max(200),
      }),
    )
    .max(40)
    .default([]),
});
export type Profile = z.infer<typeof profile>;
export const storeKey = 'anatomia-study-v2';
export function read<T>(key: string, schema: z.ZodType<T>, fallback: T): T {
  try {
    return schema.parse(JSON.parse(localStorage.getItem(key) ?? 'null'));
  } catch {
    return fallback;
  }
}
export const readProfile = () => read(storeKey, profile, profile.parse({}));
export const readNotebook = () =>
  read(notebook, sceneSchema.array().max(20), []);
export function writeProfile(p: Profile) {
  localStorage.setItem(storeKey, JSON.stringify(profile.parse(p)));
}
export const keyFor = (a: Pick<RecordRef, 's'> & Partial<RecordRef>) =>
  a.key ?? systemKey(a.s);
export function reviewed(
  state: Profile,
  answer: z.infer<typeof attempt>,
): Partial<Profile> {
  const step = answer.correct
    ? Math.min(5, (state.queue[answer.id]?.step ?? 0) + 1)
    : 0;
  const due = answer.at + [10 / 1440, 1, 3, 7, 14, 30][step] * 86400000;
  return {
    queue: { ...state.queue, [answer.id]: { step, due } },
    results: [answer, ...state.results].slice(0, 500),
  };
}
