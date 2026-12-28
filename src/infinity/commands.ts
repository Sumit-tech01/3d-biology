import { z } from 'zod';
import type { RecordRef } from '../atlas/catalog';
const id = z.string().min(1).max(1600);
export const actionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('show'), key: id }),
  z.object({ type: z.literal('pair'), keys: z.tuple([id, id]) }),
  z.object({ type: z.literal('practice') }),
  z.object({ type: z.literal('lesson') }),
  z.object({
    type: z.literal('microscope'),
    slide: z.enum(['renal', 'division']),
  }),
]);
export function studyAction(
  text: string,
  groups: RecordRef[][],
  selected: RecordRef | null,
) {
  const q = text
    .trim()
    .toLowerCase()
    .replace(/[.!?]$/, '');
  const find = (phrase: string) => {
    const name = phrase.trim().toLowerCase().replace(/^the /, '');
    const candidates = groups
      .flat()
      .filter(
        (r) =>
          [r.side, r.name].filter(Boolean).join(' ').toLowerCase() === name,
      );
    return candidates.length === 1 ? candidates[0] : null;
  };
  const show = q.match(/^(?:show|isolate|explain) (.+)$/);
  const pair = q.match(/^compare (.+?) (?:and|with|vs) (.+)$/);
  const describe = (r: RecordRef) => [r.side, r.name].filter(Boolean).join(' ');
  const compare = (a?: RecordRef | null, b?: RecordRef | null) =>
    a && b && a.key !== b.key
      ? {
          title: 'Compare ' + describe(a) + ' and ' + describe(b),
          action: actionSchema.parse({ type: 'pair', keys: [a.key, b.key] }),
        }
      : null;
  if (pair) return compare(find(pair[1]), find(pair[2]));
  if (
    [
      'practice',
      'start a quiz',
      'generate a structure-identification quiz',
    ].includes(q)
  )
    return {
      title: 'Open 3D practice',
      action: actionSchema.parse({ type: 'practice' }),
    };
  if (!selected && !show) return null;
  if (selected) {
    if (['open lesson', 'open its related lesson'].includes(q))
      return {
        title: 'Open the system lesson',
        action: actionSchema.parse({ type: 'lesson' }),
      };
    if (['show vessels', 'display the associated blood vessels'].includes(q)) {
      if (/^Kidney\.[lr]$/.test(selected.id))
        return compare(
          find(selected.side + ' renal artery'),
          find(selected.side + ' renal vein'),
        );
      if (selected.id === 'Heart')
        return compare(
          find('left coronary artery'),
          find('right coronary artery'),
        );
    }
    if (['show a relevant microscopic model', 'show microscopy'].includes(q)) {
      if (/^Kidney\.[lr]$/.test(selected.id))
        return {
          title: 'Compare a mouse kidney slide',
          action: actionSchema.parse({ type: 'microscope', slide: 'renal' }),
        };
      if (selected.s === 11)
        return {
          title: 'Inspect the human mitosis field',
          action: actionSchema.parse({ type: 'microscope', slide: 'division' }),
        };
    }
  }
  if (show) {
    const target = show[1] === 'this organ' ? selected : find(show[1]);
    if (target)
      return {
        title: 'Inspect ' + describe(target) + ' in 3D',
        action: actionSchema.parse({ type: 'show', key: target.key }),
      };
  }
  return null;
}
