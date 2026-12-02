import {
  DirectionalLight, HemisphereLight, MathUtils, NeutralToneMapping, PerspectiveCamera, Scene, Vector3, WebGLRenderer,
} from 'three'
import type { BufferGeometry, Mesh, MeshStandardMaterial } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { SceneQuality, SceneStats } from './types.ts'

const modelUrl = '/models/exhibit-v1.glb'

export const exhibitViews: { target: [number, number, number]; offset: [number, number, number]; layers: Record<string, number> }[] = [
  { target: [0, .855, .008], offset: [.48, .11, 2.85], layers: { skin: 1, skeleton: 1, skull: .85, ribs: .65, lungs: .91, heart: 1, airway: 1, liver: 1, gut: 1 } },
  { target: [0, 1.21, .02], offset: [-.37, .06, 1.55], layers: { ribs: 1, skeleton: 1, skull: 1, lungs: .86, heart: 1, airway: 1, liver: 1, gut: 1 } },
  { target: [.015, 1.304, .025], offset: [-.16, .034, .38], layers: { ribs: .12, heart: 1, arteries: 1, veins: .9, lungs: .06 } },
  { target: [0, 1.315, .01], offset: [.15, .012, .78], layers: { ribs: .18, heart: .7, lungs: 1, airway: 1, arteries: .7 } },
  { target: [0, 1.613, -.024], offset: [.22, .04, .37], layers: { skull: .13, brain: 1, skeleton: .3 } },
  { target: [0, .99, .016], offset: [.55, .08, 2.43], layers: { skeleton: 1, skull: .15, brain: 1, ribs: .44, lungs: .68, heart: 1, airway: 1, arteries: 1, veins: .8, liver: 1, gut: 1 } },
  { target: [0, .854, .008], offset: [.71, .12, 2.79], layers: { skeleton: 1, skull: .9, ribs: .5, brain: .72, lungs: .8, heart: 1, airway: 1, arteries: 1, liver: 1, gut: 1 } },
]

const landmarks = [null, null, 'heart', 'lungs', 'brain', null, null]
const resolution = { low: .85, medium: 1.2, high: 1.65 }
type Part = Mesh<BufferGeometry, MeshStandardMaterial>

export async function openExhibit(
  host: HTMLDivElement,
  landmark: HTMLElement,
  quality: SceneQuality,
  onLost: () => void,
  report: (stats: SceneStats) => void,
  signal: AbortSignal,
) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: quality !== 'low', powerPreference: 'low-power' })
  if (!context) throw new Error('WebGL 2 unavailable')
  const renderer = new WebGLRenderer({ canvas, context })
  renderer.toneMapping = NeutralToneMapping
  renderer.setClearColor(0x000000, 0)
  canvas.className = 'exhibit-canvas'
  canvas.setAttribute('aria-hidden', 'true')

  let atlas
  try {
    const response = await fetch(modelUrl, { signal })
    if (!response.ok) throw new Error('Anatomy unavailable')
    atlas = await new GLTFLoader().parseAsync(await response.arrayBuffer(), '')
    signal.throwIfAborted()
  } catch (error) {
    renderer.forceContextLoss()
    renderer.dispose()
    throw error
  }

  const scene = new Scene()
  const camera = new PerspectiveCamera(37, 1, .025, 8)
  const key = new DirectionalLight('#fff2e5', 2.12)
  key.position.set(-3, 5, 5)
  const fill = new DirectionalLight('#f2f1e7', .85)
  fill.position.set(4, 1.5, 2)
  const rim = new DirectionalLight('#fff2df', 1.05)
  rim.position.set(2, 4, -4)
  scene.add(key, fill, rim, new HemisphereLight('#fffaf2', '#9b7e6b', 1.38), atlas.scene)

  const parts = new Map<string, Part>()
  atlas.scene.traverse((object) => {
    if ('isMesh' in object && object.isMesh) parts.set(object.name, object as Part)
  })
  host.append(canvas)

  let frame = 0
  let position = 0
  let lastFrame = 0
  let lastReport = 0
  let frameTime = 0
  let slowSamples = 0
  let density = Math.min(devicePixelRatio || 1, resolution[quality])
  let width = 0
  let height = 0
  let visible = true
  let dirty = true
  let motion = true
  let phaseTime = 0
  const target = new Vector3()
  const offset = new Vector3()
  const cursor = new Vector3()

  function schedule() {
    if (!frame && visible && !document.hidden && width && height) frame = requestAnimationFrame(draw)
  }

  function invalidate() {
    dirty = true
    schedule()
  }

  function resize(force = false) {
    const w = host.clientWidth
    const h = host.clientHeight
    if (!force && w === width && h === height) return
    width = w
    height = h
    if (!width || !height) return
    renderer.setPixelRatio(density)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.fov = camera.aspect < .61 ? 43 : 37
    camera.updateProjectionMatrix()
    invalidate()
  }

  function draw(now: number) {
    frame = 0
    if (!visible || document.hidden || !width || !height) return
    const step = Math.round(position)
    const moving = motion && (step === 2 || step === 3)
    if (!dirty && !moving) return
    const gap = lastFrame ? now - lastFrame : 0
    if (gap > 0 && gap < (quality === 'low' ? 29 : 14)) {
      schedule()
      return
    }
    if (gap > 0 && gap < 200) {
      frameTime = frameTime ? frameTime * .88 + gap * .12 : gap
      phaseTime += Math.min(gap, 52)
      slowSamples = gap > 53 ? slowSamples + 1 : Math.max(0, slowSamples - 1)
      if (slowSamples === 12 && density > .56) {
        slowSamples = 0
        density = Math.max(.56, density * .85)
        resize(true)
      }
    }
    const index = Math.floor(position)
    const current = exhibitViews[index]
    const next = exhibitViews[Math.min(6, index + 1)]
    const fraction = MathUtils.smoothstep(position - index, 0, 1)
    target.set(...current.target).lerp(cursor.set(...next.target), fraction)
    offset.set(...current.offset).lerp(cursor.set(...next.offset), fraction)
    camera.position.copy(target).add(offset)
    camera.lookAt(target)
    const pulse = Math.pow(Math.max(0, Math.sin(phaseTime / 835 * Math.PI * 2)), 6)
    const breath = .5 - Math.cos(phaseTime / 3900 * Math.PI * 2) * .5
    for (const [name, mesh] of parts) {
      const a = current.layers[name] ?? 0
      const b = next.layers[name] ?? 0
      const opacity = MathUtils.lerp(a, b, fraction)
      mesh.visible = opacity > .025
      if (!mesh.visible) continue
      mesh.material.opacity = opacity
      mesh.material.transparent = opacity < .98
      mesh.material.depthWrite = opacity >= .98
      mesh.renderOrder = name === 'skin' ? 2 : name === 'ribs' ? 1 : 0
      mesh.scale.setScalar(1)
      if (motion && step === 2 && name === 'heart') mesh.scale.setScalar(1 + pulse * .035)
      if (motion && step === 3 && name === 'lungs') mesh.scale.set(1 + breath * .023, 1 + breath * .02, 1 + breath * .025)
    }
    renderer.render(scene, camera)
    const anchor = parts.get(landmarks[step] ?? '')
    landmark.hidden = !anchor
    if (anchor) {
      anchor.getWorldPosition(cursor)
      cursor.z += .065
      if (step === 3) cursor.x += .065
      cursor.project(camera)
      const left = MathUtils.clamp((cursor.x * .5 + .5) * width, 0, width - 118)
      const top = MathUtils.clamp((.5 - cursor.y * .5) * height, 10, height - 26)
      landmark.style.transform = 'translate(' + left + 'px, ' + top + 'px)'
      landmark.textContent = step === 2 ? 'Heart' : step === 3 ? 'Left lung' : 'Brain'
    }
    if (now - lastReport > 700 || !lastReport) {
      lastReport = now
      const { calls, triangles } = renderer.info.render
      report({ frameMs: frameTime, fps: frameTime ? 1000 / frameTime : 0, calls, triangles, width: canvas.width, height: canvas.height })
    }
    lastFrame = now
    dirty = false
    if (moving) schedule()
  }

  function contextLost(event: Event) {
    event.preventDefault()
    onLost()
  }

  const observer = new ResizeObserver(() => resize())
  observer.observe(host)
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) invalidate()
  })
  intersection.observe(host)
  document.addEventListener('visibilitychange', invalidate)
  canvas.addEventListener('webglcontextlost', contextLost)
  resize()
  return {
    update(progress: number, animated: boolean) {
      position = MathUtils.clamp(progress, 0, 6)
      motion = animated
      invalidate()
    },
    dispose() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      intersection.disconnect()
      document.removeEventListener('visibilitychange', invalidate)
      canvas.removeEventListener('webglcontextlost', contextLost)
      for (const mesh of parts.values()) {
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
      renderer.forceContextLoss()
      renderer.dispose()
      canvas.remove()
    },
  }
}
