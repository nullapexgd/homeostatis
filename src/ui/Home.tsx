import { useEffect, useRef, useState } from 'react'
import type { GraphicsPreset } from '../anatomy/types.ts'
import { Exhibit } from './Exhibit.tsx'
import { Icon } from './Icons.tsx'
import './home.css'

const stages = [
  {
    label: 'The body', title: 'The machinery\nof life.',
    text: 'Your heart, lungs and brain work together to keep the inside of your body steady. Scroll to see how.',
  },
  {
    label: 'Under the skin', title: 'Beneath\nthe surface.',
    text: 'Skin protects the body. Under it, the ribs curve around the heart and lungs. The spine supports the body from behind.',
  },
  {
    label: 'Circulation', title: 'Follow\nthe flow.',
    text: 'Your heart pumps blood. Blood carries oxygen, nutrients and hormones to your cells and takes waste away.',
  },
  {
    label: 'Respiration', title: 'Take\na breath.',
    text: 'Air travels down the windpipe into both lungs. Oxygen moves into the blood, and carbon dioxide moves out.',
  },
  {
    label: 'Coordination', title: 'Your brain\nkeeps watch.',
    text: 'Your brain gets messages about things like temperature. It sends signals that help the body cool down, warm up, or change how fast you breathe.',
  },
  {
    label: 'Working together', title: 'Find your\nbalance.',
    text: 'When you run, your muscles need more oxygen. Your heart and lungs work harder to supply it. Keeping conditions steady as things change is called homeostasis.',
  },
  {
    label: 'Try it', title: 'A hot day\non the field.',
    text: 'You’ve been playing soccer in the sun, and your body is heating up. Can you cool down and replace the water you lost?',
  },
]

export function Home({ preset, reducedMotion, diagnostics }: {
  preset: GraphicsPreset; reducedMotion: boolean; diagnostics: boolean
}) {
  const film = useRef<HTMLElement>(null)
  const [progress, setProgress] = useState(0)
  const stage = Math.round(progress)
  const slide = stages[stage]
  useEffect(() => {
    const section = film.current
    if (!section || reducedMotion) return
    let frame = 0
    let top = 0
    let distance = 1
    const sample = () => {
      frame = 0
      const next = Math.max(0, Math.min(6, (window.scrollY - top) * 6 / distance))
      setProgress(Math.round(next * 120) / 120)
    }
    const update = () => {
      if (!frame) frame = requestAnimationFrame(sample)
    }
    const measure = () => {
      const sticky = section.firstElementChild as HTMLElement
      top = section.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(sticky).top) || 0)
      distance = Math.max(1, section.offsetHeight - sticky.offsetHeight)
      update()
    }
    measure()
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', measure)
    return () => {
      removeEventListener('scroll', update)
      removeEventListener('resize', measure)
      cancelAnimationFrame(frame)
    }
  }, [reducedMotion])

  function move(index: number) {
    if (reducedMotion) {
      setProgress(index)
      return
    }
    const section = film.current
    if (!section) return
    const sticky = section.firstElementChild as HTMLElement
    const first = section.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(sticky).top) || 0)
    scrollTo({ top: first + (section.offsetHeight - sticky.offsetHeight) * index / 6, behavior: 'smooth' })
  }

  return <section ref={film} className={reducedMotion ? 'film still' : 'film'} aria-label="Introduction to the body">
    <div className="film-sticky">
      <div className="exhibit-spread">
        <div className="exhibit-copy">
          <h1 className="sr-only">HOMEOSTASIS</h1>
          <h2 className="exhibit-title">{slide.title.split('\n').map((line) => <span key={line}>{line}</span>)}</h2>
          <p className="exhibit-description">{slide.text}</p>
          {stage === 6
            ? <a className="exhibit-start" href="/simulate/demo">Play the soccer mission <Icon name="arrow" size={17}/></a>
            : <button className="exhibit-next" type="button" onClick={() => move(stage + 1)}>
              {stage === 0 ? 'Look inside' : 'Next chapter'} <Icon name="down" size={17}/>
            </button>}
        </div>
        <Exhibit progress={progress} preset={preset} reducedMotion={reducedMotion} diagnostics={diagnostics}/>
      </div>
      <div className="exhibit-footer">
        <nav className="exhibit-chapters" aria-label="Introduction chapters">
          {stages.map((item, index) => <button key={item.label} type="button" onClick={() => move(index)}
            aria-current={index === stage ? 'step' : undefined}>{item.label}</button>)}
        </nav>
        <a className="exhibit-skip" href="/explore">Skip introduction <Icon name="arrow" size={15}/></a>
      </div>
    </div>
  </section>
}
