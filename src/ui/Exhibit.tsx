import { useEffect, useRef, useState } from 'react'
import type { openExhibit } from '../anatomy/exhibitScene.ts'
import type { GraphicsPreset, SceneStats } from '../anatomy/types.ts'

const stills = [
  ['outside', 'Cutaway of the whole body showing skin on one side and organs and bones beneath it'],
  ['inside', 'Chest and abdomen with the rib cage, lungs, heart and digestive organs'],
  ['heart', 'Heart between the large blood vessels that carry blood in and out'],
  ['lungs', 'Both lungs with the windpipe, heart and nearby blood vessels'],
  ['brain', 'Side view of the brain and the brainstem'],
  ['balance', 'The heart, lungs and brain positioned within the whole body'],
  ['soccer', 'Full-body view of the selected organs and skeleton'],
] as const

type ExhibitSession = Awaited<ReturnType<typeof openExhibit>>

export function Exhibit({ progress, preset, reducedMotion, diagnostics }: {
  progress: number; preset: GraphicsPreset; reducedMotion: boolean; diagnostics: boolean
}) {
  const host = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const session = useRef<ExhibitSession>(null)
  const current = useRef(progress)
  const diagnosticsEnabled = useRef(diagnostics)
  const [ready, setReady] = useState(false)
  const [unavailable, setUnavailable] = useState(false)
  const [stats, setStats] = useState<SceneStats>()
  const quality = preset === 'auto' ? 'low' : preset
  const staticView = reducedMotion || quality === '2d' || unavailable

  useEffect(() => {
    current.current = progress
    session.current?.update(progress, !reducedMotion)
  }, [progress, reducedMotion])

  useEffect(() => { diagnosticsEnabled.current = diagnostics }, [diagnostics])

  useEffect(() => {
    if (staticView || !host.current || !label.current) return
    const holder = host.current
    const landmark = label.current
    const work = new AbortController()
    setReady(false)
    const timeout = setTimeout(() => setUnavailable(true), 7500)
    void import('../anatomy/exhibitScene.ts').then(async ({ openExhibit: start }) => {
      if (work.signal.aborted) return
      const opened = await start(holder, landmark, quality, () => setUnavailable(true), (sample) => {
        if (diagnosticsEnabled.current) setStats(sample)
      }, work.signal)
      if (work.signal.aborted) {
        opened.dispose()
        return
      }
      session.current = opened
      opened.update(current.current, true)
      setReady(true)
    }).catch(() => {
      if (!work.signal.aborted) setUnavailable(true)
    }).finally(() => clearTimeout(timeout))
    return () => {
      clearTimeout(timeout)
      work.abort()
      session.current?.dispose()
      session.current = null
    }
  }, [quality, staticView])

  const [still, alt] = stills[Math.round(progress)]
  return <div className="exhibit" data-renderer={ready && !staticView ? 'webgl' : 'static'}>
    {(!ready || staticView) && <img className="exhibit-still" src={'/diagrams/exhibit-' + still + '.webp'} alt={alt} width={640} height={700}/>}
    {!staticView && <>
      <div ref={host} className={ready ? 'exhibit-host loaded' : 'exhibit-host'}
        role="img" aria-label="Anatomical models from BodyParts3D and Z-Anatomy"/>
      <span ref={label} className="exhibit-landmark" hidden aria-hidden="true"/>
    </>}
    {diagnostics && stats && ready && !staticView && <div className="exhibit-stat" aria-label="Graphics diagnostics">
      {quality} · {stats.width} × {stats.height} · {stats.calls} draws · {stats.triangles.toLocaleString()} triangles
      {stats.fps ? ' · ' + Math.round(stats.fps) + ' fps' : ''}
    </div>}
  </div>
}
