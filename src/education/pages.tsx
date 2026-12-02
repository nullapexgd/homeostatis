import { type CSSProperties, type ReactNode, useState } from 'react'
import { missions } from '../simulation/scenarios.ts'
import { curriculum, organById, systemById } from './curriculum.ts'
import { references, type ReferenceId } from './references.ts'
import './education.css'

const disclaimer = 'HOMEOSTASIS is a simplified educational simulation. It is not a medical diagnostic or treatment tool.'

const coreVitals = [
  ['Heart rate', 'How many times the heart beats each minute. It often rises when you move.'],
  ['Body temperature', 'How warm the inside of the body is, shown in degrees Celsius.'],
  ['Blood oxygen', 'How full the blood’s oxygen carriers are, shown as a percent.'],
  ['Hydration', 'A game meter showing how much water is available to the body.'],
  ['Energy', 'A game meter showing the fuel the body has ready to use.'],
  ['Body condition', 'A word that sums up how much strain the body is under right now.'],
]

function PageTitle({ section, title, children }: { section: string; title: string; children: ReactNode }) {
  return <header className="edu-title">
    <p className="eyebrow">{section}</p>
    <h1>{title}</h1>
    <p>{children}</p>
  </header>
}

function SourceList({ ids }: { ids: readonly ReferenceId[] }) {
  return <ul className="edu-sources">
    {ids.map(id => <li key={id}><a href={references[id].url}>{references[id].title}</a><span>{references[id].publisher}</span></li>)}
  </ul>
}

function AssetCredits() {
  return <>
    <p>The landing exhibit combines two licensed anatomy sources. BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.</p>
    <p>The heart, lungs, left main bronchus and liver use Z-Anatomy by Gauthier Kervyn and Marcin Zielinski, converted by ArianArsenal for Anatomy Explorer. Those meshes are CC BY-SA 4.0 and are derived from BodyParts3D under CC BY-SA 2.1 Japan. The exhibit groups and simplifies the models for display.</p>
    <p><a href="/credits/exhibit-assets.json" download>Download the landing exhibit asset manifest</a></p>
    <p>The anatomy lab uses simplified illustrations created for HOMEOSTASIS. <a href="/credits/anatomy-assets.json" download>Download the anatomy lab asset manifest</a>.</p>
  </>
}

function AnatomyDisclosure({ anatomy }: { anatomy: ReactNode }) {
  const [visible, setVisible] = useState(false)
  return <>
    <button className="button" type="button" onClick={() => setVisible(value => !value)} aria-expanded={visible} aria-controls="system-anatomy">
      {visible ? 'Hide anatomy' : 'Show interactive anatomy'}
    </button>
    <div id="system-anatomy" className="edu-anatomy" hidden={!visible}>{visible && anatomy}</div>
  </>
}

export function LearnPage({ id, anatomy }: { id?: string; anatomy?: ReactNode }) {
  if (!id) return <article className="page edu-page">
    <PageTitle section="Learn" title="Body systems">Your body makes small changes all day to keep things like temperature and water in balance. This is called homeostasis.</PageTitle>
    <div className="edu-grid">
      {curriculum.map(system => <a className="edu-system" href={`/learn/${system.id}`} key={system.id} style={{ '--system-color': system.color } as CSSProperties}>
        <span className="edu-system-mark" aria-hidden="true" />
        <h2>{system.name}</h2>
        <p>{system.functions}</p>
        <span className="edu-system-arrow" aria-hidden="true">↗</span>
      </a>)}
    </div>
    <p className="edu-takeaway">This assignment covers ten groups of body systems. You can also read about the <a href="/learn/reproductive">reproductive system</a>.</p>
  </article>

  if (id === 'reproductive') return <article className="page edu-page">
    <a className="edu-return" href="/learn">← All body systems</a>
    <PageTitle section="Optional reading" title="Reproductive system">This system makes reproductive cells and hormones. It also makes human reproduction possible.</PageTitle>
    <div className="edu-copy">
      <section><h2>Organs and structures</h2><p>Ovaries, fallopian tubes, uterus, vagina, testes, sperm ducts, penis, and glands such as the prostate.</p></section>
      <section><h2>What it does</h2><p>Ovaries release egg cells and testes make sperm cells. If an egg and sperm join, a pregnancy can develop in the uterus.</p></section>
      <section><h2>How the body stays in balance</h2><p>Reproductive organs and the <a href="/learn/endocrine">endocrine system</a> send hormone signals to each other. These signals help control puberty and reproductive cycles. The body's other systems can maintain things like temperature, oxygen, and water even at times when reproduction cannot occur.</p></section>
      <section><h2>Where you see it</h2><p>During puberty, hormone signals help guide changes as the body matures.</p></section>
      <section><h2>Source</h2><SourceList ids={['reproduction']} /></section>
    </div>
  </article>

  const system = curriculum.find(item => item.id === id)
  if (!system) return <article className="page edu-page">
    <PageTitle section="Learn" title="System unavailable">Choose a body system from the curriculum.</PageTitle>
    <a className="button" href="/learn">See all body systems</a>
  </article>

  const mission = missions[system.mission - 1]
  return <article className="page edu-page" style={{ '--system-color': system.color } as CSSProperties}>
    <a className="edu-return" href="/learn">← All body systems</a>
    <PageTitle section="Body systems" title={system.name}>{system.functions}</PageTitle>
    <div className="edu-split">
      <div className="edu-copy">
        <section>
          <h2>How it keeps you in balance</h2>
          <p>{system.homeostasis}</p>
        </section>
        <section>
          <h2>Organs and structures</h2>
          <p>{system.structures}</p>
          <div className="edu-disclosures">
            {system.organs.map(organId => {
              const organ = organById[organId]
              return <details key={organId}>
                <summary>{organ.name}</summary>
                <p>{organ.function}</p>
                <p>{organ.homeostasis}</p>
                <ul>{organ.connections.map(connection => <li key={connection.id}><a href={`/learn/${connection.id}`}>{systemById[connection.id].name}</a> · {connection.text}</li>)}</ul>
              </details>
            })}
          </div>
        </section>
        <section>
          <h2>Systems that work together</h2>
          <ul className="edu-connections">{system.connections.map(connection => <li key={connection.id}>
            <a href={`/learn/${connection.id}`}>{systemById[connection.id].name}</a>
            <p>{connection.text}</p>
          </li>)}</ul>
        </section>
        <section>
          <h2>Look closer</h2>
          <div className="edu-disclosures"><details><summary>Learn more about {system.shortName.toLowerCase()}</summary><p>{system.advanced}</p></details></div>
          <SourceList ids={system.references} />
        </section>
      </div>
      <aside className="edu-side" aria-label="Examples and activities">
        <section className="edu-inset">
          <h2>In everyday life</h2>
          <p>{system.example}</p>
        </section>
        <section className="edu-inset">
          <h2>Try it in a mission</h2>
          <p>{system.gameplay}</p>
          <a className="button" href={`/simulate/campaign/${system.mission}`}>{mission.title}</a>
        </section>
        <section className="edu-inset">
          <h2>Find it in the body</h2>
          <p>Pick a highlighted organ in the model or use the organ names above to learn what it does.</p>
          {anatomy ? <a href="#anatomy">See interactive anatomy ↓</a> : <a href={`/explore?system=${system.id}`}>Open the anatomy lab ↗</a>}
        </section>
      </aside>
    </div>
    {anatomy && <section className="edu-anatomy-section" id="anatomy">
      <h2>Interactive anatomy</h2>
      <AnatomyDisclosure key={id} anatomy={anatomy} />
    </section>}
  </article>
}

export function RulesContent() {
  return <div className="edu-copy edu-rules">
    <section>
      <h3>1. Keep your body in balance</h3>
      <p>Each mission gives you a situation and a goal. Read the goal, press Start, then watch what changes. Try one action at a time and give your body a chance to respond.</p>
      <p>Open <a href="/simulate">Simulate</a> to pick the tutorial, campaign, short demo, or sandbox. The campaign has ten missions. Sandbox lets you experiment without scores or a deadline.</p>
    </section>
    <section>
      <h3>2. Read the signs</h3>
      <dl className="edu-vitals">{coreVitals.map(([name, meaning]) => <div key={name}><dt>{name}</dt><dd>{meaning}</dd></div>)}</dl>
      <p>Check the event log for clues. Turn on Advanced view for more signs and trends, including breathing rate and blood sugar. Hydration uses 100 as its starting reference. Each mission has its own balance ranges. A faster heartbeat during a run can help the body keep up.</p>
    </section>
    <section>
      <h3>3. Choose what to do</h3>
      <p>Actions depend on the mission. You can rest, move, drink, eat, cool off, warm up, or wait. A drink or meal takes time to have its full effect. In sandbox, you can also change air temperature and the infection challenge.</p>
      <p>Your body changes some things on its own. For example, it can sweat when you get hot and breathe faster when you run. Select organs and check the system notes to see why.</p>
    </section>
    <section>
      <h3>4. Earn up to 100 points</h3>
      <ul className="edu-scoring">
        <li><strong>60 points · Balance</strong><span>The game tracks how far and how long your signs drift from a mission’s goal ranges. Brief changes cost less than large or lasting changes.</span></li>
        <li><strong>25 points · Goals</strong><span>Complete the mission tasks. Each task is worth an equal share.</span></li>
        <li><strong>15 points · Exploration</strong><span>Explore the systems listed in the mission. Each listed system is worth an equal share and counts once.</span></li>
      </ul>
      <p>The game adds those three parts. Repeating an action by itself earns zero points. Balance ranges and failure limits are rules for this model.</p>
    </section>
    <section>
      <h3>5. Finish, review, or try again</h3>
      <p>Finish every task before the timer ends. The body can briefly enter the critical zone. Eight game seconds in a row ends the attempt early. If time runs out and a goal is still open, try again.</p>
      <p>Review what happened and why after each attempt. The campaign summary brings together your scores, systems, and decisions. You can retry any mission as many times as you want.</p>
      <p>Use Pause to stop game time and Resume to continue. Use the speed menu to change how fast game time passes. Retry or Reset starts the current attempt over. The campaign saves progress in this browser where storage is available.</p>
    </section>
  </div>
}

export function RulesPage() {
  return <article className="page edu-page">
    <PageTitle section="Simulate" title="Game rules">Help your body stay in balance. Read the goal, choose what to do, and watch how the body responds.</PageTitle>
    <p className="edu-actions"><a className="button primary" href="/simulate/tutorial">Start the tutorial</a><a className="button" href="/simulate/demo">Try a short demo</a></p>
    <h2 className="edu-sr-only">How to play</h2>
    <RulesContent />
    <p className="edu-takeaway">{disclaimer}</p>
  </article>
}

export function TeacherPage() {
  return <article className="page edu-page edu-teacher">
    <PageTitle section="Human Body Systems Choice Board" title="Teacher overview">This guide maps the eight-point Create a Game option to the body systems, anatomy, missions, and game rules.</PageTitle>
    <p className="edu-actions"><a className="button primary" href="/simulate/demo">Open the short demo</a><a className="button" href="#curriculum">View the curriculum map</a><button className="button edu-print" type="button" onClick={() => window.print()}>Print overview</button></p>
    <div className="edu-copy">
      <section className="edu-teacher-section">
        <h2>Assignment checklist</h2>
        <ul className="edu-checklist">
          <li><strong>Ten body systems, organs, functions, and homeostasis.</strong> All are listed in the curriculum map. Each system lesson also has an everyday example, organ details, and links to related systems.</li>
          <li><strong>Complete game rules.</strong> The rules below cover actions, scoring, how missions end, and how to retry.</li>
          <li><strong>Creative game.</strong> Players make choices in everyday situations and watch linked body systems respond over time. Try the soccer demo or inspect each system in the <a href="/explore">anatomy lab</a>.</li>
        </ul>
      </section>
      <section className="edu-teacher-section" id="curriculum">
        <h2>Curriculum map</h2>
        <p>These are the ten groups used for this assignment. The immune and lymphatic systems share a row because they work closely together.</p>
        <table className="edu-map" role="table">
          <caption className="edu-sr-only">Ten body systems, their organs, roles, homeostasis, and related missions</caption>
          <thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Body system and lesson</th><th scope="col" role="columnheader">Main organs and structures</th><th scope="col" role="columnheader">Primary functions</th><th scope="col" role="columnheader">How it supports balance</th><th scope="col" role="columnheader">Related mission</th></tr></thead>
          <tbody role="rowgroup">{curriculum.map(system => <tr key={system.id} role="row">
            <th scope="row" role="rowheader"><a href={`/learn/${system.id}`}>{system.name}</a></th>
            <td role="cell"><span className="edu-map-label" aria-hidden="true">Organs and structures</span>{system.structures}</td>
            <td role="cell"><span className="edu-map-label" aria-hidden="true">What it does</span>{system.functions}</td>
            <td role="cell"><span className="edu-map-label" aria-hidden="true">How it supports balance</span>{system.homeostasis}</td>
            <td role="cell"><span className="edu-map-label" aria-hidden="true">Related mission</span><a href={`/simulate/campaign/${system.mission}`}>{missions[system.mission - 1].title}</a></td>
          </tr>)}</tbody>
        </table>
      </section>
      <section className="edu-teacher-section">
        <h2>How the simulation works</h2>
        <p>The model updates the body in small, even steps. As simulated muscles work harder, they use more oxygen and fuel and make more heat. The heart, lungs, and skin respond. Sweating can cool the body while using water. Students can change an input and trace its effects across systems.</p>
        <p>Standard view keeps the focus on five key signs and an overall condition. Advanced view shows more of the same model. Anatomy can be explored with keyboard controls and an organ list in 2D or 3D.</p>
        <p>{disclaimer} Game time, goal ranges, and some meters are tuned for classroom use.</p>
      </section>
      <section className="edu-teacher-section" id="game-rules">
        <h2>Complete game rules</h2>
        <RulesContent />
      </section>
      <section className="edu-teacher-section" id="sources">
        <h2>Scientific references</h2>
        <SourceList ids={['homeostasis', 'heart', 'lungs', 'digestion', 'nerves', 'hormones', 'bones', 'muscles', 'skin', 'kidneys', 'immunity']} />
        <p><a href="/references">See all scientific references and credits</a></p>
        <h3>Anatomy credits</h3>
        <AssetCredits />
      </section>
    </div>
  </article>
}

export function ReferencesPage() {
  return <article className="page edu-page">
    <PageTitle section="Learn" title="References & credits">Read the sources behind the lessons and find details about the anatomy illustrations.</PageTitle>
    <div className="edu-copy">
      <section>
        <h2>Scientific references</h2>
        <SourceList ids={Object.keys(references) as ReferenceId[]} />
      </section>
      <section>
        <h2>Anatomy credits</h2>
        <AssetCredits />
      </section>
      <section>
        <h2>What the model shows</h2>
        <p>The lessons describe how the human body works. The game uses simple rules and shorter time scales to make those ideas easier to see. A meter like energy is a game index. A reading such as heart rate has familiar units but comes from the model.</p>
        <p>Colors, motion, and flow lines help tell systems apart and show which processes are active. They are illustrations of the processes.</p>
        <p>{disclaimer}</p>
      </section>
    </div>
  </article>
}
