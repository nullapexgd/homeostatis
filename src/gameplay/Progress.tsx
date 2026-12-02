import { readLocal, storeLocal } from '../ui/preferences.ts'
import { curriculum, systemById } from '../education/curriculum.ts'
import type { SystemId } from '../education/curriculum.ts'
import { missions } from '../simulation/scenarios.ts'
import type { SimulationSnapshot } from '../simulation/types.ts'
import { Icon } from '../ui/Icons.tsx'

interface Result {
  score: number
  explored: SystemId[]
  decisions: string[]
}

const key = 'homeostasis.campaign.v1'
let current: Record<string, Result> = {}

export function campaignProgress() {
  const saved = readLocal<typeof current>(key)
  if (!saved || typeof saved !== 'object') return current
  for (const id of Object.keys(saved)) {
    const result = saved[id]
    if (missions.some((mission) => mission.id === id) && result && Number.isFinite(result.score)
      && Array.isArray(result.explored) && Array.isArray(result.decisions)
      && (!current[id] || result.score > current[id].score)) {
      current[id] = result
    }
  }
  return current
}

export function recordMission(id: string, snapshot: SimulationSnapshot) {
  const existing = campaignProgress()
  if (existing[id]?.score > snapshot.score.total) return
  current = {
    ...existing,
    [id]: { score: snapshot.score.total, explored: [...snapshot.explored], decisions: snapshot.decisions.map((decision) => decision.text) },
  }
  storeLocal(key, current)
}

export function MissionList() {
  const completed = campaignProgress()
  const count = Object.keys(completed).length
  return <div className="mission-list panel">
    <div className="mission-list-heading"><h2>Campaign missions</h2><span>{count} / {missions.length} complete</span></div>
    {missions.map((mission, index) => <a className="mission-item" href={'/simulate/campaign/' + mission.id} key={mission.id}>
      <span className="mission-number">{String(index + 1).padStart(2, '0')}</span>
      <span><strong>{mission.title}</strong><small>{mission.goal}</small></span>
      {completed[mission.id] && <span className="mission-earned"><Icon name="check" size={16}/><span>{completed[mission.id].score}/100</span></span>}
      <Icon name="arrow" size={18}/>
    </a>)}
    <a className="mission-summary-link text-link" href="/simulate/campaign/summary">See campaign summary <Icon name="arrow" size={16}/></a>
  </div>
}

export function CampaignSummary() {
  const completed = campaignProgress()
  const results = missions.filter((mission) => completed[mission.id])
  const systems = new Set(Object.values(completed).flatMap((item) => item.explored))
  const score = results.reduce((sum, mission) => sum + completed[mission.id].score, 0)
  return <section className="page text-page">
    <p className="eyebrow">Campaign</p><h1>Your campaign report</h1>
    <div className="button-row"><a className="button" href="/simulate/campaign">Back to missions</a></div>
    <div className="summary-totals panel">
      <div><span>Overall score</span><strong>{score} / {missions.length * 100}</strong></div>
      <div><span>Missions complete</span><strong>{results.length} / {missions.length}</strong></div>
      <div><span>Systems explored</span><strong>{systems.size} / {curriculum.length}</strong></div>
    </div>
    <h2>Systems you explored</h2>
    {systems.size ? <ul className="related-systems">{curriculum.filter((system) => systems.has(system.id)).map((system) => <li key={system.id}>
      <a href={'/learn/' + system.id}>{system.shortName}</a></li>)}</ul> : <p>Inspect an organ during a mission to add its system to this report.</p>}
    <h2>Challenges and choices</h2>
    {results.length ? results.map((mission) => <details className="panel summary-detail" key={mission.id}>
      <summary>{mission.title} <span>{completed[mission.id].score} / 100</span></summary>
      <p>{mission.situation}</p><p>{mission.debrief}</p>
      <p><strong>Your choices</strong> {completed[mission.id].decisions.join(', ') || 'Observed your body at rest.'}</p>
      <p><strong>Systems in this mission</strong> {mission.systems.map((id) => systemById[id].shortName).join(', ')}</p>
    </details>) : <p>Complete a mission to add its challenge and the choices you made.</p>}
    <h2>What keeps the body in balance?</h2>
    <ul>
      <li><strong>Cooling.</strong> When you're hot, your brain signals your skin to release heat. Sweat cools you as it dries, which costs water.</li>
      <li><strong>Movement.</strong> Muscles use more energy and oxygen when you run. Your breathing and heart rate speed up to help.</li>
      <li><strong>After a meal.</strong> Food is broken down. As sugar enters your blood, hormones help move it into cells and bring the level back toward balance.</li>
    </ul>
  </section>
}
