import { z } from 'zod';
import { systemIds, type RecordRef } from '../atlas/catalog.ts';
export const planes = [
  'Off',
  'Sagittal',
  'Coronal',
  'Axial',
  'Oblique',
] as const;
export const views = [
  'Front',
  'Back',
  'Left',
  'Right',
  'Top',
  'Bottom',
] as const;
const range = (lo: number, hi: number) => z.number().min(lo).max(hi);
const key = z.string().min(1).max(1600);
function systemAlpha() {
  return z.string().regex(/^(?:[0-9]|1[0-3])$/);
}
export const displaySchema = z.object({
  marks: z.array(key).max(100).default([]),
  ghost: z.boolean().default(false),
  perspective: z.boolean().default(false),
  alphas: z.record(systemAlpha(), range(5, 100)).default({}),
  plane: z.enum(planes),
  angle: range(-180, 180),
  tilt: range(-90, 90),
  flip: z.boolean(),
  offset: range(-100, 100),
  opacity: range(10, 100),
  brightness: range(60, 140),
  quality: z.enum(['Auto', 'Economy', 'High']),
  hidden: z.array(key).max(300),
});
export type Display = z.infer<typeof displaySchema>;
export const initial: Display = {
  marks: [],
  ghost: false,
  perspective: false,
  alphas: {},
  plane: 'Off',
  angle: 45,
  tilt: 20,
  flip: false,
  offset: 0,
  opacity: 100,
  brightness: 100,
  quality: 'Auto',
  hidden: [],
};
type Point = { x: number; y: number; z: number };
// Model-space signed half-space, independent of pan and camera rotation.
export function clipping(
  d: Display,
  center: Point,
  extent: Point,
): [number, number, number, number] {
  const yaw = (d.angle * Math.PI) / 180,
    pitch = (d.tilt * Math.PI) / 180;
  if (d.plane === 'Off') return [0, 0, 0, -1];
  const [x, y, z] = {
    Sagittal: [1, 0, 0],
    Coronal: [0, 0, 1],
    Axial: [0, 1, 0],
    Oblique: [
      Math.cos(pitch) * Math.sin(yaw),
      Math.sin(pitch),
      Math.cos(pitch) * Math.cos(yaw),
    ],
  }[d.plane];
  const sign = d.flip ? -1 : 1;
  const span =
    Math.abs(x) * extent.x + Math.abs(y) * extent.y + Math.abs(z) * extent.z;
  const level =
    x * center.x + y * center.y + z * center.z + (d.offset * span) / 200;
  return [sign * x, sign * y, sign * z, -sign * level];
}
export const standalone = (s: number) => s === 11 || s === 12;
const system = z.enum(systemIds);
export const sceneSchema = z.object({
  version: z.literal(1),
  title: z.string().trim().min(1).max(70),
  note: z.string().max(1500),
  system,
  layers: z.array(system).max(systemIds.length),
  sex: z.enum(['Male', 'Female']),
  part: key.nullable(),
  only: z.boolean(),
  labels: z.boolean(),
  display: displaySchema,
  camera: z.tuple([
    range(0.45, 35),
    range(-1000, 1000),
    range(-1000, 1000),
    range(-Math.PI / 2, Math.PI / 2),
    z.number(),
  ]),
});
export type Scene = z.infer<typeof sceneSchema>;
export const notebook = 'anatomia-notebook-v1';
export function resolveScene(data: unknown, groups: RecordRef[][]) {
  const scene = sceneSchema.parse(data);
  const system = systemIds.indexOf(scene.system),
    layers = scene.layers.map((id) => systemIds.indexOf(id));
  const visible = [system, ...layers];
  if (
    new Set(visible).size !== visible.length ||
    (layers.length && visible.some(standalone)) ||
    (scene.sex === 'Female' ? visible.includes(9) : visible.includes(12))
  )
    throw Error('Incompatible systems');
  const entries = new Map(
    visible.flatMap((s) => groups[s]).map((x) => [x.key, x]),
  );
  const part = scene.part ? entries.get(scene.part) : null;
  if (
    (scene.part && !part) ||
    (scene.only && part?.s !== system) ||
    [...scene.display.hidden, ...scene.display.marks].some(
      (k) => !entries.has(k),
    )
  )
    throw Error('Unsupported record');
  return { scene, system, layers, part: part ?? null };
}
