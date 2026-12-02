import { useEffect, useRef, useState } from 'react'
import AnatomyDiagram from './AnatomyDiagram.tsx'
import { structures, structureId } from './types.ts'
import type { AnatomyProps, SceneQuality, SceneStats } from './types.ts'
import type { createScene } from './scene.ts'
import './anatomy.css'

export type { GraphicsPreset } from './types.ts'

type Scene = ReturnType<typeof createScene>
type ViewCommand = Parameters<Scene['move']>[0]
const controls: [ViewCommand, string, string][] = [
  ['left', 'Rotate left', '↶'], ['right', 'Rotate right', '↷'], ['up', 'Pan up', '↑'], ['down', 'Pan down', '↓'],
  ['in', 'Zoom in', '+'], ['out', 'Zoom out', '−'], ['reset', 'Reset view', '⟲'],
]

export default function Anatomy(props: AnatomyProps) {
  const preset = props.preset ?? 'auto'
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<Scene>(null)
  const latest = useRef(props)
  const [autoQuality, setAutoQuality] = useState<'low' | '2d'>('low')
  const [failure, setFailure] = useState(false)
  const [ready, setReady] = useState(false)
  const [stats, setStats] = useState<SceneStats>()
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState<[number, number]>([0, 0])
  const [focusOverride, setFocusOverride] = useState<{ organ: string | null | undefined; focused: boolean }>()
  const focus = focusOverride?.organ === props.organ ? focusOverride?.focused ?? !!props.organ : !!props.organ
  const focusRef = useRef(focus)
  const slowFrames = useRef(0)
  const isIntro = props.cinematicStage !== undefined
  const quality = preset === 'auto' ? autoQuality : preset
  const show3D = quality !== '2d' && !failure

  useEffect(() => {
    latest.current = props
    focusRef.current = focus
    scene.current?.update(props, focus)
  }, [props, focus])

  useEffect(() => {
    if (!show3D || !host.current) return
    const surface = host.current
    let canceled = false
    let opened: Scene | undefined
    setReady(false)
    slowFrames.current = 0
    const timeout = setTimeout(() => setFailure(true), 6500)
    if (typeof WebGL2RenderingContext === 'undefined' || typeof ResizeObserver === 'undefined' || typeof IntersectionObserver === 'undefined') {
      clearTimeout(timeout)
      setFailure(true)
      return
    }
    void import('./scene.ts').then(({ createScene: openScene }) => {
      if (canceled) return
      opened = openScene(surface, quality as SceneQuality, (sample) => {
        if (latest.current.diagnostics) setStats(sample)
        if (latest.current.preset === 'auto' && sample.frameMs) {
          slowFrames.current = sample.frameMs > 56 ? slowFrames.current + 1 : Math.max(0, slowFrames.current - 1)
          if (slowFrames.current >= 5) setAutoQuality('2d')
        }
      }, () => setFailure(true))
      scene.current = opened
      opened.update(latest.current, focusRef.current)
      setReady(true)
    }).catch(() => { if (!canceled) setFailure(true) }).finally(() => clearTimeout(timeout))
    return () => {
      canceled = true
      clearTimeout(timeout)
      opened?.dispose()
      if (scene.current === opened) scene.current = null
    }
  }, [quality, show3D])

  const id = structureId(props.organ)
  function move(command: ViewCommand) {
    if (command === 'reset') {
      setZoom(1)
      setOffset([0, 0])
      setFocusOverride({ organ: props.organ, focused: false })
    }
    if (show3D && ready) scene.current?.move(command)
    else if (command === 'in' || command === 'out') setZoom((value) => Math.max(.8, Math.min(3.5, value * (command === 'in' ? 1.3 : .77))))
    else if (command === 'up' || command === 'down') setOffset(([x, y]) => [x, Math.max(-230, Math.min(230, y + (command === 'up' ? -35 : 35)))])
  }

  return <div className={'anatomy-view' + (isIntro ? ' cinematic' : '')}>
    {(!show3D || !ready) && <AnatomyDiagram {...props} zoom={zoom} zoomOffset={offset} focused={focus}/>}
    {show3D && <div className={'anatomy-gpu' + (ready ? ' ready' : '')} ref={host} role="img" aria-label="Interactive three-dimensional teaching model of the human body"/>}
    {!isIntro && <>
      <div className="anatomy-mode">
        {show3D && ready ? '3D model' : failure ? '2D compatibility · 3D unavailable' : '2D diagram'}
        {id && <span className="anatomy-selected"> · {structures[id][1]}</span>}
      </div>
      <div className="anatomy-controls" role="group" aria-label="Anatomy view controls">
        {controls.filter(([name]) => (show3D && ready) || (name !== 'left' && name !== 'right')).map(([name, label, symbol]) =>
          <button key={name} aria-label={label} title={label} onClick={() => move(name)} type="button">{symbol}</button>)}
        {id && <button className="focus-control" onClick={() => setFocusOverride({ organ: props.organ, focused: !focus })} type="button">
          {focus ? 'Full view' : 'Focus organ'}
        </button>}
      </div>
    </>}
    {props.diagnostics && <div className="anatomy-diagnostics">
      {show3D && ready && stats
        ? <>{quality} · {stats.fps ? Math.round(stats.fps) + ' fps · ' + stats.frameMs.toFixed(1) + ' ms' : 'on demand'}<br/>
          {stats.width} × {stats.height} · {stats.calls} draws · {stats.triangles.toLocaleString()} triangles<br/>Original procedural teaching atlas</>
        : (show3D && ready ? quality + ' · on-demand rendering' : '2D · SVG teaching atlas')}
    </div>}
  </div>
}
