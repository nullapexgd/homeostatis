import {
  AmbientLight, BufferAttribute, BufferGeometry, Color, DirectionalLight, PerspectiveCamera, Points, PointsMaterial,
  Raycaster, Scene, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { buildAtlas } from './geometry.ts'
import { structures, structureId } from './types.ts'
import type { AnatomyProps, SceneQuality, SceneStats } from './types.ts'

const shots: ReadonlyArray<[position: [number, number, number], target: [number, number, number]]> = [
  [[2.3, .45, 9.5], [0, .1, 0]],
  [[1.9, .27, 9.25], [0, .1, 0]],
  [[1.08, 1.9, 3.12], [.08, 1.55, .02]],
  [[.48, 1.71, 3.55], [0, 1.64, .03]],
  [[.75, 2.98, 2.45], [0, 2.76, 0]],
  [[-2.0, .42, 9.65], [0, .12, 0]],
  [[.8, .32, 9.4], [0, .1, 0]],
]

const scales = { low: .85, medium: 1.25, high: 1.8 }
const frameIntervals = { low: 30, medium: 19, high: 12 }
const normalPosition = new Vector3(1.5, .35, 9.5)
const normalTarget = new Vector3(0, .1, 0)
const coolingColor = new Color('#45c7df')
const warmColor = new Color('#ffb575')

export function createScene(host: HTMLDivElement, quality: SceneQuality, report: (stats: SceneStats) => void, lost: () => void) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { antialias: quality !== 'low', alpha: true, powerPreference: 'low-power' })
  if (!context) throw new Error('WebGL 2 is unavailable')
  const renderer = new WebGLRenderer({ canvas, context })
  renderer.setClearColor(0x000000, 0)
  renderer.domElement.setAttribute('aria-hidden', 'true')
  renderer.domElement.className = 'anatomy-canvas'
  host.append(renderer.domElement)

  const camera = new PerspectiveCamera(41, 1, .1, 45)
  camera.position.copy(normalPosition)
  const scene = new Scene()
  const light = new DirectionalLight('#cde9ff', 2.05)
  light.position.set(4, 7, 6)
  const fill = new DirectionalLight('#61a2d2', .95)
  fill.position.set(-3, 1, -4)
  scene.add(light, fill, new AmbientLight('#d2deff', .95))
  const atlas = buildAtlas(quality)
  scene.add(...atlas.meshes)

  const flowGeo = new BufferGeometry()
  const flowPosition = new Float32Array(3 * 14)
  flowGeo.setAttribute('position', new BufferAttribute(flowPosition, 3))
  const flowMaterial = new PointsMaterial({ color: '#ffd2a0', size: .034, sizeAttenuation: true, transparent: true, opacity: .8, depthWrite: false })
  const flow = new Points(flowGeo, flowMaterial)
  flow.frustumCulled = false
  flow.visible = false
  scene.add(flow)

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.target.copy(normalTarget)
  controls.minDistance = 1.0
  controls.maxDistance = 20
  controls.enableDamping = false
  controls.update()

  let props: AnatomyProps = {}
  let focused = false
  let disposed = false
  let onscreen = true
  let needsFrame = true
  let raf = 0
  let width = 0
  let height = 0
  let lastFrame = 0
  let lastReport = 0
  let smoothedFrame = 0
  let sampleCount = 0
  let transitioning = false
  let heartbeatPhase = 0
  let breathingPhase = 0
  let flowPhase = 0
  const distance = new Vector3()
  const desiredCamera = new Vector3().copy(normalPosition)
  const desiredTarget = new Vector3().copy(normalTarget)
  const nextCamera = new Vector3()
  const nextTarget = new Vector3()
  const ray = new Raycaster()
  const pointer = new Vector2()
  const pointerStart = new Vector2()
  let selectionPointer: number | null = null

  function visible() {
    return !disposed && onscreen && !document.hidden && props.active !== false && width > 0 && height > 0
  }

  function schedule() {
    if (!raf && visible()) raf = requestAnimationFrame(draw)
  }

  function invalidate() {
    needsFrame = true
    schedule()
  }

  function resize() {
    const w = host.clientWidth
    const h = host.clientHeight
    if (w === width && h === height) return
    width = w
    height = h
    if (!width || !height) return
    const density = Math.min(devicePixelRatio || 1, scales[quality])
    renderer.setPixelRatio(density)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.fov = camera.aspect < .52 ? 49 : 41
    camera.updateProjectionMatrix()
    invalidate()
  }

  function cameraTarget(immediate: boolean) {
    if (props.cinematicStage !== undefined) {
      const position = Math.min(6, Math.max(0, props.cinematicStage))
      const index = Math.floor(position)
      const fraction = position - index
      const amount = fraction * fraction * (3 - 2 * fraction)
      const next = shots[Math.min(6, index + 1)]
      desiredCamera.set(...shots[index][0]).lerp(nextCamera.set(...next[0]), amount)
      desiredTarget.set(...shots[index][1]).lerp(nextTarget.set(...next[1]), amount)
    } else if (focused && props.organ && structureId(props.organ)) {
      desiredTarget.set(...structures[structureId(props.organ)!][2])
      distance.copy(camera.position).sub(controls.target).normalize().multiplyScalar(2.75)
      desiredCamera.copy(desiredTarget).add(distance)
    } else {
      desiredCamera.copy(normalPosition)
      desiredTarget.copy(normalTarget)
    }
    if (immediate) {
      camera.position.copy(desiredCamera)
      controls.target.copy(desiredTarget)
      controls.update()
    }
    transitioning = !immediate
  }

  function draw(now: number) {
    raf = 0
    if (!visible()) return
    const intro = props.cinematicStage
    const phase = Math.round(intro ?? -1)
    const movingVitals = !props.reducedMotion && !!props.vitals?.active
    const animated = !props.reducedMotion && (movingVitals || phase === 2 || phase === 3)
    const gap = lastFrame ? now - lastFrame : 0
    if (!needsFrame && !transitioning && !animated) return
    if (gap > 0 && gap < frameIntervals[quality] && !needsFrame) {
      schedule()
      return
    }
    const dt = Math.min(gap, 50)
    if (gap > 0 && gap < 130 && (transitioning || animated)) {
      smoothedFrame = smoothedFrame ? smoothedFrame * .88 + gap * .12 : gap
      sampleCount++
    }
    if (transitioning) {
      const smoothing = 1 - Math.exp(-Math.max(dt, 16) / 90)
      camera.position.lerp(desiredCamera, smoothing)
      controls.target.lerp(desiredTarget, smoothing)
      if (camera.position.distanceToSquared(desiredCamera) + controls.target.distanceToSquared(desiredTarget) < .00005) {
        camera.position.copy(desiredCamera)
        controls.target.copy(desiredTarget)
        transitioning = false
      }
      controls.update()
    }
    if (animated) {
      heartbeatPhase += dt * (props.vitals?.heartRate ?? 72) / 60000
      breathingPhase += dt * (props.vitals?.respiratoryRate ?? 15) / 60000
      flowPhase += dt * (props.vitals?.heartRate ?? 72) / 92000
    }
    flow.visible = animated && (phase === 2 || props.system === 'circulatory') && !props.hiddenSystems?.includes('circulatory')
    if (flow.visible) {
      for (let index = 0; index < 14; index++) {
        const t = (index / 14 + flowPhase) % 1
        const offset = index * 3
        flowPosition[offset] = .04 + Math.sin(t * 3.6) * .057
        flowPosition[offset + 1] = 1.87 - t * 1.65
        flowPosition[offset + 2] = -.02 + Math.sin(t * 5.4) * .06
      }
      flowGeo.getAttribute('position').needsUpdate = true
    }
    for (const mesh of atlas.meshes) {
      const id = structureId(mesh.name)
      if (!id) continue
      const system = structures[id][0]
      const focus = intro === undefined ? props.system
        : phase === 2 ? 'circulatory' : phase === 3 ? 'respiratory' : phase === 4 ? 'nervous' : null
      const selected = id === props.organ
      const hidden = props.hiddenSystems?.includes(system)
      const outer = id === 'skin' || id === 'muscles'
      const baselineHidden = id === 'pituitary' || id === 'sweat-glands' || id === 'bone-marrow'
      mesh.visible = !hidden && (focus ? focus === system || id === 'skin' || selected
        : (phase !== 0 || outer || system === 'skeletal' || system === 'respiratory' || id === 'heart' || id === 'brain')
          && (!baselineHidden || selected))
      if (!mesh.visible) continue
      mesh.scale.setScalar(1)
      mesh.material.emissive.setHex(0x000000)
      if (id === 'skin') {
        mesh.material.opacity = focus === 'integumentary' ? .62 : intro === undefined ? .11
          : .12 + .22 * Math.max(0, 1 - intro)
        mesh.material.emissive.copy(coolingColor).multiplyScalar(.035 + (props.vitals?.sweat ?? 0) * .11)
      }
      if (animated && id === 'heart') mesh.scale.setScalar(1 + Math.max(0, Math.sin(heartbeatPhase * 2 * Math.PI)) ** 5 * .078)
      if (animated && id === 'lungs') mesh.scale.set(1 + Math.sin(breathingPhase * 2 * Math.PI) * .04, 1 + Math.sin(breathingPhase * 2 * Math.PI) * .035, 1)
      if (id === 'muscles') mesh.material.emissive.copy(warmColor).multiplyScalar((props.vitals?.activity ?? 0) * .12)
      if (system === 'immune') mesh.material.emissive.copy(coolingColor).multiplyScalar((props.vitals?.immune ?? 0) * .25)
      if (id === 'stomach' || id === 'intestines') mesh.material.emissive.copy(warmColor).multiplyScalar((props.vitals?.digestion ?? 0) * .17)
      if (id === 'kidneys') mesh.material.emissive.copy(coolingColor).multiplyScalar((props.vitals?.kidney ?? 0) * .22)
      if (selected) mesh.material.emissive.setHex(0x38515d)
    }
    renderer.render(scene, camera)
    lastFrame = now
    needsFrame = false
    if ((props.diagnostics || props.preset === 'auto') && (now - lastReport >= 620 || !lastReport)) {
      lastReport = now
      const { calls, triangles } = renderer.info.render
      const frameMs = sampleCount >= 5 ? smoothedFrame : 0
      report({ fps: frameMs ? 1000 / frameMs : 0, frameMs, width: renderer.domElement.width, height: renderer.domElement.height, calls, triangles })
    }
    if (transitioning || animated) schedule()
  }

  function pointerDown(event: PointerEvent) {
    if (event.button !== 0) return
    selectionPointer = event.pointerId
    pointerStart.set(event.clientX, event.clientY)
  }

  function pointerUp(event: PointerEvent) {
    if (selectionPointer !== event.pointerId) return
    selectionPointer = null
    if (props.cinematicStage !== undefined || !props.onSelect || Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 7) return
    const rect = renderer.domElement.getBoundingClientRect()
    pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, (1 - (event.clientY - rect.top) / rect.height) * 2 - 1)
    ray.setFromCamera(pointer, camera)
    const hits = ray.intersectObjects(atlas.meshes, false)
    const hit = hits.find(({ object }) => object.visible && (object.name !== 'skin' || props.system === 'integumentary'))
    if (hit) props.onSelect(hit.object.name)
  }

  function onLost(event: Event) {
    event.preventDefault()
    lost()
  }

  function pauseTransition() { transitioning = false }

  const observer = new ResizeObserver(resize)
  observer.observe(host)
  const intersection = new IntersectionObserver(([entry]) => {
    onscreen = entry.isIntersecting
    if (onscreen) invalidate()
  })
  intersection.observe(host)
  renderer.domElement.addEventListener('pointerdown', pointerDown)
  renderer.domElement.addEventListener('pointerup', pointerUp)
  renderer.domElement.addEventListener('webglcontextlost', onLost)
  document.addEventListener('visibilitychange', invalidate)
  controls.addEventListener('change', invalidate)
  controls.addEventListener('start', pauseTransition)
  resize()

  return {
    update(value: AnatomyProps, focus: boolean) {
      const cameraChanged = props.cinematicStage !== value.cinematicStage || props.organ !== value.organ || focused !== focus
      props = value
      focused = focus
      controls.enabled = props.cinematicStage === undefined
      renderer.domElement.style.touchAction = controls.enabled ? 'none' : 'pan-y'
      if (cameraChanged) cameraTarget(!!value.reducedMotion || !lastFrame)
      invalidate()
    },
    move(command: 'left' | 'right' | 'up' | 'down' | 'in' | 'out' | 'reset') {
      transitioning = false
      if (command === 'reset') {
        focused = false
        cameraTarget(!!props.reducedMotion)
      } else if (command === 'in' || command === 'out') {
        distance.copy(camera.position).sub(controls.target)
        const length = Math.max(controls.minDistance, Math.min(controls.maxDistance, distance.length() * (command === 'in' ? .78 : 1.28)))
        camera.position.copy(controls.target).add(distance.setLength(length))
      } else if (command === 'left' || command === 'right') {
        distance.copy(camera.position).sub(controls.target).applyAxisAngle(nextTarget.set(0, 1, 0), command === 'left' ? -.34 : .34)
        camera.position.copy(controls.target).add(distance)
      } else {
        const shift = command === 'up' ? .28 : -.28
        camera.position.y += shift
        controls.target.y += shift
      }
      controls.update()
      invalidate()
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(raf)
      intersection.disconnect()
      observer.disconnect()
      document.removeEventListener('visibilitychange', invalidate)
      renderer.domElement.removeEventListener('webglcontextlost', onLost)
      renderer.domElement.removeEventListener('pointerdown', pointerDown)
      renderer.domElement.removeEventListener('pointerup', pointerUp)
      controls.removeEventListener('change', invalidate)
      controls.removeEventListener('start', pauseTransition)
      controls.dispose()
      atlas.dispose()
      flowGeo.dispose()
      flowMaterial.dispose()
      renderer.forceContextLoss()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
