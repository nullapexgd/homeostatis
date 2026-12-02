import { useEffect, useRef } from 'react'
import type { Physiology, SimulationSnapshot } from '../simulation/types.ts'

type Signal = keyof Physiology
interface Metric { field: Signal; label: string; unit: string; min: number; max: number; decimals?: number; factor?: number; hint: string }

const basics: Metric[] = [
  { field: 'heartRate', label: 'Heart rate', unit: 'beats/min', min: 40, max: 180, hint: 'How fast your heart pumps.' },
  { field: 'temperature', label: 'Body temperature', unit: '°C', min: 34, max: 41, decimals: 1, hint: 'How warm it is inside your body.' },
  { field: 'oxygen', label: 'Blood oxygen', unit: '%', min: 80, max: 100, hint: 'How much oxygen your blood is carrying compared to its capacity.' },
  { field: 'hydration', label: 'Hydration', unit: 'index', min: 40, max: 124, hint: 'How much water your body has in this model.' },
  { field: 'energy', label: 'Energy', unit: '/ 100', min: 0, max: 100, hint: 'Fuel available for activity in this model.' },
]

const extra: Metric[] = [
  { field: 'respiratoryRate', label: 'Breathing rate', unit: 'breaths/min', min: 6, max: 48, hint: 'How fast you breathe.' },
  { field: 'glucose', label: 'Blood glucose', unit: 'mg/dL', min: 50, max: 180, hint: 'Glucose is a sugar your cells use for energy.' },
  { field: 'fatigue', label: 'Fatigue', unit: '/ 100', min: 0, max: 100, hint: 'How tired your body is in this model.' },
  { field: 'bloodVolume', label: 'Blood volume', unit: 'index', min: 53, max: 122, hint: 'How much blood is in circulation compared with the starting reference.' },
  { field: 'cardiacOutput', label: 'Blood pumped', unit: 'L/min', min: 2, max: 20, decimals: 1, hint: 'Cardiac output is the amount of blood the heart pumps each minute.' },
  { field: 'bloodPressure', label: 'Mean blood pressure', unit: 'mmHg', min: 45, max: 145, hint: 'Average pressure pushing blood through your vessels.' },
  { field: 'carbonDioxide', label: 'Carbon dioxide', unit: 'index', min: 75, max: 160, hint: 'A model index for this waste gas.' },
  { field: 'immunity', label: 'Immune response', unit: '/ 100', min: 0, max: 100, factor: 100, hint: 'A model index for how active your defenses are.' },
  { field: 'jointLoad', label: 'Joint load', unit: '/ 100', min: 0, max: 100, factor: 100, hint: 'How hard your joints are working in this model.' },
  { field: 'shivering', label: 'Shivering', unit: '/ 100', min: 0, max: 100, factor: 100, hint: 'Muscle movements that help make heat.' },
  { field: 'sweat', label: 'Sweating', unit: '/ 100', min: 0, max: 100, factor: 100, hint: 'How much the skin is using sweat to cool the body.' },
  { field: 'demand', label: 'Energy demand', unit: '× resting', min: 1, max: 6, decimals: 1, hint: 'How much work the body needs to do compared with resting.' },
  { field: 'hormones', label: 'Hormone signal', unit: '/ 100', min: 0, max: 100, hint: 'A model estimate of the stress signals that travel through your blood.' },
  { field: 'electrolytes', label: 'Electrolytes', unit: 'index', min: 73, max: 132, hint: 'An estimate of how well minerals dissolved in body water stay in balance.' },
]

function Trend({ metric, history, value }: { metric: Metric; history: SimulationSnapshot['history']; value: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const factor = metric.factor ?? 1
  const start = (history[0]?.state[metric.field] ?? value / factor) * factor
  const difference = value - start
  const trend = Math.abs(difference) < (metric.decimals ? .1 : .75) ? 'steady' : difference > 0 ? 'rising' : 'falling'
  useEffect(() => {
    const context = canvas.current?.getContext('2d')
    if (!context) return
    const { width, height } = context.canvas
    context.clearRect(0, 0, width, height)
    context.beginPath()
    context.strokeStyle = '#2b3c4c'
    for (const proportion of [.2, .5, .8]) {
      const y = height * proportion
      context.moveTo(0, y)
      context.lineTo(width, y)
    }
    context.stroke()
    context.beginPath()
    context.lineWidth = 2.4
    context.strokeStyle = '#65c4e0'
    const samples = history.length > 1 ? history.map((entry) => entry.state[metric.field] * factor) : [value, value]
    samples.forEach((sample, index) => {
      const x = index * width / (samples.length - 1)
      const ratio = Math.max(0, Math.min(1, (sample - metric.min) / (metric.max - metric.min)))
      const y = 3 + (1 - ratio) * (height - 6)
      if (index === 0) context.moveTo(x, y)
      else context.lineTo(x, y)
    })
    context.stroke()
  }, [metric, history, value, factor])
  const first = history[0]?.time ?? 0
  const last = history.at(-1)?.time ?? first
  return <figure className="vital-trend">
    <canvas ref={canvas} width={248} height={40} role="img" aria-label={metric.label + ' is ' + trend}/>
    <figcaption><span>{Math.floor(first)}–{Math.floor(last)} s</span><span>{metric.min}–{metric.max} {metric.unit}</span></figcaption>
  </figure>
}

export function Vitals({ snapshot, advanced }: { snapshot: SimulationSnapshot; advanced: boolean }) {
  return <section className="panel readings" aria-label="Vital signs">
    <div className="readings-heading"><h2>Vital signs</h2><span className={'condition ' + snapshot.status.toLowerCase()}>
      <span className="indicator"/>{snapshot.status}</span></div>
    <p className="readings-explanation">{snapshot.explanation}</p>
    <dl className="metrics">
      {(advanced ? [...basics, ...extra] : basics).map((metric) => {
        const value = snapshot.state[metric.field] * (metric.factor ?? 1)
        return <div className="metric" key={metric.field}>
          <dt title={metric.hint}>{metric.label}</dt>
          <dd><strong>{value.toFixed(metric.decimals ?? 0)}</strong><span>{metric.unit}</span></dd>
          {advanced && <Trend metric={metric} history={snapshot.history} value={value}/>}
        </div>
      })}
    </dl>
    {!advanced && <details className="advanced-explanation"><summary>What are these numbers?</summary>
      <dl className="vital-glossary">{basics.map((metric) => <div key={metric.field}>
        <dt>{metric.label}</dt><dd>{metric.hint}{metric.field === 'hydration' ? ' It starts near 100 on an ordinary day.' : ''}</dd>
      </div>)}</dl>
    </details>}
    {advanced && <details className="advanced-explanation"><summary>What are these numbers?</summary>
      <p>Heart rate, breathing rate, temperature, blood sugar, blood flow, and pressure use familiar units. Hydration, blood volume, carbon dioxide, and electrolytes use 100 as the starting reference. Other signs with scores out of 100 are game estimates.</p>
      <p>Feedback means a change causes a response. For example, when you get hot, sweating can cool you. In this model, each change is calculated every tenth of a simulated second.</p>
      <p><a className="text-link" href="/references">Read the scientific references</a></p>
    </details>}
  </section>
}
