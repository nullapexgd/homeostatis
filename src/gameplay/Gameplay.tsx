import { useEffect, useRef, useState } from 'react'
import { AnatomyPanel } from '../ui/Explore.tsx'
import type { Graphics } from '../ui/Explore.tsx'
import { Icon } from '../ui/Icons.tsx'
import { playCue } from '../ui/preferences.ts'
import { systemById } from '../education/curriculum.ts'
import { actions, demo, missionById, missions, tutorial } from '../simulation/scenarios.ts'
import type { Action, Environment, Mission, Speed } from '../simulation/types.ts'
import { useSimulation } from '../simulation/useSimulation.ts'
import { CampaignSummary, MissionList, recordMission } from './Progress.tsx'
import { Vitals } from './Vitals.tsx'

type GameProps = Graphics & { advanced: boolean; sound: boolean; setAdvanced: (advanced: boolean) => void }

const disclaimer = 'HOMEOSTASIS is a simplified educational simulation. It is not a medical diagnostic or treatment tool.'
const sandboxActions: Action[] = ['rest', 'walk', 'exercise', 'drink', 'eat', 'shade', 'warm', 'breathe']

function clock(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')
}

function SimulateIndex({ campaignOnly }: { campaignOnly: boolean }) {
  return <section className="page mode-page">
    <div className="page-heading"><div><p className="eyebrow">Simulate</p><h1>{campaignOnly ? 'Campaign' : 'Keep your body in balance.'}</h1>
      <p>Make a choice, watch your vital signs, and help your body adjust.</p></div>
      <a className="button" href="/rules"><Icon name="book"/> Read the rules</a></div>
    {!campaignOnly && <div className="mode-options">
      <a className="panel mode-featured" href="/simulate/tutorial"><span className="mode-icon"><Icon name="play" size={27}/></span>
        <h2>Start here</h2><p>Learn the controls by walking, checking your heart rate, and taking a break.</p>
        <span className="text-link">Play the tutorial <Icon name="arrow"/></span></a>
      <a className="panel" href="/simulate/sandbox"><span className="mode-icon"><Icon name="settings" size={25}/></span>
        <h2>Sandbox</h2><p>Try your own experiments. Change the weather, get active, and watch what happens.</p>
        <span className="text-link">Open sandbox <Icon name="arrow"/></span></a>
      <a className="panel" href="/simulate/demo"><span className="mode-icon"><Icon name="target" size={25}/></span>
        <h2>Teacher demo</h2><p>Play a short version of the hot-day mission and see how your body cools down.</p>
        <span className="text-link">Play the demo <Icon name="arrow"/></span></a>
    </div>}
    <MissionList/>
  </section>
}

function SandboxInputs({ environment, patch }: {
  environment: Environment; patch: (value: Partial<Pick<Environment, 'ambient' | 'activity' | 'infection'>>) => void
}) {
  return <div className="sandbox-inputs">
    <label><span>Air temperature <strong>{Math.round(environment.ambient)} °C</strong></span>
      <input aria-label="Air temperature" type="range" min={0} max={43} step={1} value={Math.round(environment.ambient)}
        onChange={(event) => patch({ ambient: event.target.valueAsNumber })}/></label>
    <label><span>Activity level <strong>{Math.round(environment.activity * 100)}%</strong></span>
      <input aria-label="Activity level" type="range" min={0} max={100} step={1} value={Math.round(environment.activity * 100)}
        onChange={(event) => patch({ activity: event.target.valueAsNumber / 100 })}/></label>
    <label><span>Pretend infection challenge <strong>{Math.round(environment.infection * 100)}%</strong></span>
      <input aria-label="Pretend infection challenge" type="range" min={0} max={100} step={5} value={Math.round(environment.infection * 20) * 5}
        onChange={(event) => patch({ infection: event.target.valueAsNumber / 100 })}/></label>
  </div>
}

const tabs = [['mission', 'Mission'], ['vitals', 'Vital signs'], ['body', 'Body view']] as const

function Simulator({ mission, advanced, setAdvanced, sound, ...graphics }: GameProps & { mission: Mission | null }) {
  const { snapshot, send } = useSimulation(mission)
  const [tab, setTab] = useState<(typeof tabs)[number][0]>('mission')
  const [action, setAction] = useState<Action>()
  const resultHeading = useRef<HTMLHeadingElement>(null)
  const shownResult = useRef(false)
  const atEnd = snapshot.outcome !== 'running'
  const nextMission = mission && missions.find((entry) => Number(entry.id) === Number(mission.id) + 1)
  const start = snapshot.time === 0 && snapshot.paused
  const relevantActions = mission?.actions ?? sandboxActions

  useEffect(() => {
    if (!atEnd) {
      shownResult.current = false
      return
    }
    if (shownResult.current) return
    shownResult.current = true
    if (mission && snapshot.outcome === 'success') {
      if (missions.includes(mission)) recordMission(mission.id, snapshot)
      playCue(sound, true)
    }
    if (matchMedia('(max-width: 880px)').matches) setTab('mission')
    resultHeading.current?.focus()
  }, [atEnd, mission, snapshot, sound])

  function reset() {
    setAction(undefined)
    send({ type: 'reset' })
  }
  function choose(value: Action) {
    setAction(value)
    playCue(sound)
    send({ type: 'action', action: value })
  }
  function toggle() {
    if (start) playCue(sound)
    send({ type: 'pause', paused: !snapshot.paused })
  }

  const title = mission?.title ?? 'Sandbox'
  return <section className="page game-page">
    <div className="game-top">
      <div><a className="text-link back-link" href={mission && Number(mission.id) ? '/simulate/campaign' : '/simulate'}>← {mission && Number(mission.id) ? 'Campaign missions' : 'Simulation modes'}</a>
        <h1>{title}</h1></div>
      <button type="button" className="button info-toggle" aria-pressed={advanced} onClick={() => setAdvanced(!advanced)}>
        <Icon name="settings" size={16}/>Advanced view
      </button>
    </div>
    <div className="mobile-game-tabs" aria-label="Simulation panels">
      {tabs.map(([value, label]) => <button key={value} aria-pressed={tab === value} onClick={() => setTab(value)}>
        {!mission && value === 'mission' ? 'Experiment' : label}</button>)}
    </div>
    <div className="workstation" data-panel={tab}>
      <div className="work-vitals"><Vitals snapshot={snapshot} advanced={advanced}/></div>
      <div className="work-body">
        <AnatomyPanel {...graphics} compact onExplore={(system) => send({ type: 'explore', system })}
          vitals={{ active: !snapshot.paused, heartRate: snapshot.state.heartRate, respiratoryRate: snapshot.state.respiratoryRate,
            activity: snapshot.environment.activity, sweat: snapshot.state.sweat, immune: snapshot.state.immunity, digestion: Math.max(0, (snapshot.state.glucose - 92) / 40),
            kidney: Math.max(0, (95 - snapshot.state.hydration) / 25) }}/>
        {mission && <div className="systems-in-play">
          {mission.systems.map((id) => <a className="system-pill" key={id} href={'/learn/' + id}
            style={{ '--system-color': systemById[id].color } as React.CSSProperties}>
            <span className="system-dot"/>{systemById[id].shortName}</a>)}
        </div>}
      </div>
      <section className="panel mission-console work-mission" aria-label={mission ? 'Mission controls' : 'Sandbox controls'}>
        {mission ? <>
          <p className="eyebrow">{mission.id === 'tutorial' ? 'Guided tutorial' : mission.id === 'demo' ? 'Short demo' : 'Mission ' + mission.id + ' of ' + missions.length}</p>
          <h2>{mission.goal}</h2><p>{mission.situation}</p>
          <ol className="objectives">
            {snapshot.objectives.map((item) => <li key={item.label} data-complete={item.complete}>
              <div className="objective-text"><span className="objective-mark">{item.complete && <Icon name="check" size={12}/>}</span>
                <span>{item.label}<span className="sr-only"> {item.complete ? 'Complete' : 'In progress'}</span></span></div>
              {!item.complete && item.progress > 0 && <progress max={1} value={item.progress} aria-label={item.label}/>}
            </li>)}
          </ol>
        </> : <>
          <p className="eyebrow">Free experiment</p><h2>Change one thing. See what follows.</h2>
          <p>Press Start, then change the air temperature or move around. Watch your vital signs for a few seconds.</p>
          <SandboxInputs environment={snapshot.environment} patch={(patch) => send({ type: 'environment', patch })}/>
        </>}
        {!atEnd ? <>
          {start && <button className="button primary start-mission" onClick={toggle}><Icon name="play"/> Start {mission ? 'mission' : 'experiment'}</button>}
          <div className="action-heading"><h3>Your actions</h3>{snapshot.paused && !start && <span>Paused</span>}</div>
          <div className="actions">
            {relevantActions.map((value) => <button key={value} type="button" className={action === value ? 'last-action' : undefined}
              onClick={() => choose(value)} title={actions[value].explanation}>{actions[value].label}</button>)}
          </div>
          {action && <p className="action-explanation">{actions[action].explanation}</p>}
          {mission && <button className="mobile-body-shortcut link-button" type="button" onClick={() => setTab('body')}>
            Inspect a body system <Icon name="arrow" size={15}/>
          </button>}
          {mission && <details className="mission-hint" open={mission.id === 'tutorial' ? true : undefined}>
            <summary>Need a hint?</summary><p>{mission.hint}</p></details>}
        </> : mission && <div className={'mission-result ' + snapshot.outcome}>
          <h3 ref={resultHeading} tabIndex={-1}>{snapshot.outcome === 'success' ? 'Mission complete' : 'Try this mission again'}</h3>
          {snapshot.failureReason && <p>{snapshot.failureReason}</p>}
          <p>{mission.debrief}</p>
          <dl className="score-parts"><div><dt>Balance</dt><dd>{snapshot.score.balance} / 60</dd></div>
            <div><dt>Goals</dt><dd>{snapshot.score.objectives} / 25</dd></div>
            <div><dt>Systems explored</dt><dd>{snapshot.score.understanding} / 15</dd></div></dl>
          <div className="button-row">
            <button type="button" className="button" onClick={reset}>Retry mission</button>
            {snapshot.outcome === 'success' && (nextMission ? <a className="button primary" href={'/simulate/campaign/' + nextMission.id}>Next mission <Icon name="arrow"/></a> :
              mission.id === '10' ? <a className="button primary" href="/simulate/campaign/summary">Campaign report <Icon name="arrow"/></a> :
              <a className="button primary" href="/simulate/campaign">Choose a mission <Icon name="arrow"/></a>)}
          </div>
        </div>}
      </section>
    </div>
    <section className="panel transport" aria-label="Simulation time and controls">
      <div className="transport-left">
        <button type="button" className="button primary transport-play" onClick={toggle} disabled={atEnd}>
          <Icon name={snapshot.paused ? 'play' : 'pause'} size={17}/>{start ? 'Start' : snapshot.paused ? 'Resume' : 'Pause'}
        </button>
        <button type="button" className="icon-button" onClick={reset} aria-label="Reset simulation" title="Reset simulation"><Icon name="reset"/></button>
        <label className="speed-control"><span className="sr-only">Simulation speed</span>
          <select value={snapshot.speed} onChange={(event) => send({ type: 'speed', speed: Number(event.target.value) as Speed })}>
            {[1, 2, 4].map((speed) => <option key={speed} value={speed}>{speed}× speed</option>)}</select></label>
      </div>
      <div className="transport-time"><span>{clock(snapshot.time)}{mission ? ' / ' + clock(mission.duration) : ''}</span>
        {mission && <progress aria-label="Mission time" value={snapshot.time} max={mission.duration}/>}</div>
      {mission && <div className="transport-score"><span>Homeostasis score</span><strong>{snapshot.score.total} <small>/ 100</small></strong></div>}
    </section>
    <section className="panel event-timeline">
      <h2>What changed?</h2>
      {snapshot.events.length ? <ol>{snapshot.events.slice(-8).reverse().map((event, index) =>
        <li key={event.time + '-' + index}><time>{clock(event.time)}</time><span>{event.text}</span></li>)}</ol>
        : <p>Changes and their causes will appear here as you play.</p>}
    </section>
    {graphics.diagnostics && <p className="simulation-diagnostic">Simulation steps: {snapshot.updatesPerSecond.toFixed(1)} per real second</p>}
    <p className="disclaimer">{disclaimer}</p>
  </section>
}

export default function Gameplay({ path, ...props }: GameProps & { path: string }) {
  if (path === '/simulate' || path === '/simulate/campaign') return <SimulateIndex campaignOnly={path.endsWith('/campaign')}/>
  if (path === '/simulate/campaign/summary') return <CampaignSummary/>
  if (path === '/simulate/sandbox') return <Simulator {...props} mission={null}/>
  const mission = path === '/simulate/demo' ? demo : path === '/simulate/tutorial' ? tutorial
    : path.startsWith('/simulate/campaign/') ? missionById.get(path.split('/')[3]) : undefined
  if (mission) return <Simulator {...props} mission={mission}/>
  return <section className="page text-page"><h1>Mission unavailable</h1><a className="button" href="/simulate">See simulation modes</a></section>
}
