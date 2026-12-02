import { organById, systemById } from '../education/curriculum.ts'
import type { OrganId, SystemId } from '../education/curriculum.ts'

export type GraphicsPreset = 'auto' | '2d' | 'low' | 'medium' | 'high'
export type SceneQuality = Exclude<GraphicsPreset, 'auto' | '2d'>

export interface AnatomyVitals {
  active?: boolean
  heartRate?: number
  respiratoryRate?: number
  activity?: number
  sweat?: number
  immune?: number
  digestion?: number
  kidney?: number
}

export interface AnatomyProps {
  preset?: GraphicsPreset
  cinematicStage?: number
  reducedMotion?: boolean
  system?: string | null
  hiddenSystems?: readonly string[]
  organ?: string | null
  onSelect?: (organId: string) => void
  vitals?: AnatomyVitals
  diagnostics?: boolean
  active?: boolean
}

type Point = [number, number, number]
type Structure = [SystemId, string, Point]

// Coordinates face forward. Positive x is the person's left.
const anchors = {
  heart: [0.13, 1.52, 0.28],
  'blood-vessels': [0, 0.42, 0.15],
  lungs: [0, 1.65, 0.25],
  airways: [0, 2.16, 0.11],
  stomach: [0.27, 0.91, 0.27],
  liver: [-0.24, 1.06, 0.24],
  intestines: [0, 0.39, 0.24],
  brain: [0, 2.86, 0.01],
  'spinal-cord': [0, 1.2, -0.22],
  nerves: [0, 0.25, -0.15],
  pituitary: [0, 2.72, 0.12],
  thyroid: [0, 2.15, 0.15],
  pancreas: [0.05, 0.86, 0.11],
  adrenals: [0, 0.97, -0.19],
  skull: [0, 2.77, 0.02],
  'rib-cage': [0, 1.57, 0.06],
  spine: [0, 1.15, -0.25],
  'limb-bones': [0.4, -1.28, -0.02],
  muscles: [0.36, -0.77, 0.2],
  diaphragm: [0, 1.18, 0.06],
  skin: [0, 0.5, 0],
  'sweat-glands': [1.14, 0.75, 0.11],
  kidneys: [0, 0.81, -0.16],
  bladder: [0, -0.02, 0.08],
  ureters: [0, 0.33, -0.12],
  'lymph-nodes': [0.63, 1.53, 0.02],
  spleen: [0.5, 0.98, 0.04],
  thymus: [0.015, 1.83, 0.3],
  'bone-marrow': [0.31, -0.77, 0.03],
} satisfies Record<OrganId, Point>

export type StructureId = OrganId
export const structures = Object.fromEntries(Object.entries(anchors).map(([key, point]) => {
  const organ = organById[key as OrganId]
  return [key, [organ.system, organ.name, point]]
})) as Record<StructureId, Structure>
export const systemColor = (system: SystemId) => systemById[system].color

export function structureId(id?: string | null): StructureId | undefined {
  return id && Object.hasOwn(structures, id) ? id as StructureId : undefined
}

export const stageFocus = [null, null, 'heart', 'lungs', 'brain', null, null] as const

export interface SceneStats {
  fps: number
  frameMs: number
  width: number
  height: number
  calls: number
  triangles: number
}
