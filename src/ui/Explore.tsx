import { lazy, Suspense, useState } from 'react'
import type { AnatomyVitals, GraphicsPreset } from '../anatomy/types.ts'
import { curriculum, organById, systemById } from '../education/curriculum.ts'
import type { OrganId, SystemId } from '../education/curriculum.ts'
import { Icon } from './Icons.tsx'

const Anatomy = lazy(() => import('../anatomy/Anatomy.tsx'))

export type Graphics = { preset: GraphicsPreset; reducedMotion: boolean; diagnostics: boolean }

export function AnatomyPanel({ initialSystem, preset, reducedMotion, diagnostics, compact = false, onExplore, systemFilter, vitals, active = true }: Graphics & {
  initialSystem?: SystemId | null
  compact?: boolean
  onExplore?: (system: SystemId) => void
  systemFilter?: SystemId[]
  vitals?: AnatomyVitals
  active?: boolean
}) {
  const [system, setSystem] = useState<SystemId | null>(initialSystem ?? null)
  const [organ, setOrgan] = useState<OrganId | null>(null)
  const [hiddenSystems, setHiddenSystems] = useState<SystemId[]>([])
  const selectedOrgan = organ ? organById[organ] : undefined
  const selectedSystem = system ? systemById[system] : selectedOrgan ? systemById[selectedOrgan.system] : undefined
  const listed = curriculum.filter((entry) => !systemFilter || systemFilter.includes(entry.id))
  function selectOrgan(id: string) {
    const found = organById[id as OrganId]
    if (!found) return
    setHiddenSystems((list) => list.filter((value) => value !== found.system))
    setOrgan(id as OrganId)
    if (system && system !== found.system) setSystem(found.system)
    onExplore?.(found.system)
  }
  function selectSystem(id: SystemId | null) {
    setSystem(id)
    setOrgan(null)
    if (id) setHiddenSystems((list) => list.filter((value) => value !== id))
  }
  return <div className={compact ? 'anatomy-layout compact' : 'anatomy-layout'}>
    {!compact && <aside className="panel anatomy-library">
      <h2>Body systems</h2>
      <button className="system-option" aria-pressed={!system} onClick={() => selectSystem(null)}>
        <span className="system-dot all"/> Full body
      </button>
      {listed.map((entry) => <button key={entry.id} className="system-option" aria-pressed={system === entry.id}
        onClick={() => selectSystem(entry.id)}><span className="system-dot" style={{ background: entry.color }}/>{entry.shortName}</button>)}
      <details className="layer-settings"><summary>Visible layers</summary>
        {listed.map((entry) => <label key={entry.id}><input type="checkbox" checked={!hiddenSystems.includes(entry.id)}
          onChange={() => setHiddenSystems((list) => list.includes(entry.id) ? list.filter((id) => id !== entry.id) : [...list, entry.id])}/>{entry.shortName}</label>)}
      </details>
    </aside>}
    <section className="panel anatomy-display" aria-label="Anatomical model">
      <div className="anatomy-header">
        <span className="eyebrow"><span className="indicator"/> {system ? systemById[system].shortName : 'Full body'}</span>
        {compact && <label className="compact-selector"><span className="sr-only">Isolate a body system</span>
          <select value={system ?? ''} onChange={(event) => selectSystem(event.target.value as SystemId || null)}>
            <option value="">Full body</option>
            {listed.map((entry) => <option key={entry.id} value={entry.id}>{entry.shortName}</option>)}
          </select>
        </label>}
      </div>
      <div className="anatomy-stage">
        {active && <Suspense fallback={<div className="anatomy-loading">Opening anatomy…</div>}>
          <Anatomy preset={preset} reducedMotion={reducedMotion} diagnostics={diagnostics} system={system}
            hiddenSystems={hiddenSystems} organ={organ} onSelect={selectOrgan} vitals={vitals}/>
        </Suspense>}
      </div>
      {!compact && <p className="anatomy-foot">Drag to rotate, or use the view controls. Choose an organ to see what it does.</p>}
    </section>
    <aside className={compact ? 'anatomy-details' : 'panel anatomy-details'} aria-label="Organ information">
      <label className="organ-picker"><span>{compact ? 'Inspect an organ' : 'Choose an organ'}</span>
        <select value={organ ?? ''} onChange={(event) => event.target.value ? selectOrgan(event.target.value) : setOrgan(null)}>
          <option value="">Select an organ</option>
          {(system ? [systemById[system]] : listed).map((entry) =>
            <optgroup key={entry.id} label={entry.shortName}>{entry.organs.map((id) =>
              <option key={id} value={id}>{organById[id].name}</option>)}</optgroup>)}
        </select>
      </label>
      {selectedOrgan ? <div className="organ-detail" key={organ}>
        <h2>{selectedOrgan.name}</h2>
        <p>{selectedOrgan.function}</p>
        <p>{selectedOrgan.homeostasis}</p>
        <details><summary>Learn more</summary><ul>{selectedOrgan.connections.map((connection) =>
          <li key={connection.id}>{connection.text}</li>)}</ul></details>
      </div> : selectedSystem ? <div className="organ-detail">
        <h2>{selectedSystem.name}</h2><p>{selectedSystem.homeostasis}</p>
      </div> : !compact && <p>Select a body system to see its organs. Some organs help more than one system.</p>}
      {selectedSystem && <a className="text-link" href={'/learn/' + selectedSystem.id}>Read about this system <Icon name="arrow" size={15}/></a>}
    </aside>
  </div>
}

export default function Explore({ initialSystem, ...graphics }: Graphics & { initialSystem: string | null }) {
  const system = curriculum.find((entry) => entry.id === initialSystem)?.id
  return <section className="page lab-page">
    <div className="page-heading"><div><p className="eyebrow">Explore</p><h1>Anatomy lab</h1>
      <p>Look inside the human body. Pick a system, then choose an organ to see how it helps.</p></div>
      <a className="button" href="/learn"><Icon name="book"/> Body systems guide</a></div>
    <AnatomyPanel initialSystem={system} {...graphics}/>
  </section>
}
