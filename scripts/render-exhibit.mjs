import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { Matrix3, PerspectiveCamera, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { exhibitViews } from '../src/anatomy/exhibitScene.ts'

const file = readFileSync('public/models/exhibit-v1.glb')
const atlas = await new GLTFLoader().parseAsync(Uint8Array.from(file).buffer, '')
atlas.scene.updateMatrixWorld(true)

const width = 640
const height = 700
const out = 'public/diagrams'
const names = ['outside', 'inside', 'heart', 'lungs', 'brain', 'balance', 'soccer']
const direction = new Vector3(-.55, .72, .70).normalize()
const fill = new Vector3(.7, .30, .45).normalize()
const point = new Vector3()
const normal = new Vector3()
const normalMatrix = new Matrix3()
const camera = new PerspectiveCamera(37, width / height, .025, 8)
const srgb = (channel) => 255 * (channel <= .0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - .055)

mkdirSync(out, { recursive: true })
for (const [index, name] of names.entries()) {
  const { target, offset, layers } = exhibitViews[index]
  camera.position.set(...target).add(point.set(...offset))
  camera.lookAt(...target)
  camera.updateMatrixWorld()
  const pixels = new Uint8Array(width * height * 4)
  const depth = new Float32Array(width * height).fill(1)

  atlas.scene.traverse((mesh) => {
    const opacity = layers[mesh.name] ?? 0
    if (!mesh.isMesh || opacity < .2) return
    const positions = mesh.geometry.getAttribute('position')
    const normals = mesh.geometry.getAttribute('normal')
    const color = mesh.material.color
    const vertices = mesh.geometry.index.array
    const projection = new Float32Array(positions.count * 4)
    normalMatrix.getNormalMatrix(mesh.matrixWorld)
    for (let i = 0; i < positions.count; i++) {
      point.fromBufferAttribute(positions, i).applyMatrix4(mesh.matrixWorld).project(camera)
      normal.fromBufferAttribute(normals, i).applyNormalMatrix(normalMatrix)
      projection.set([
        (point.x * .5 + .5) * width,
        (.5 - point.y * .5) * height,
        point.z,
        .40 + .83 * Math.max(0, direction.dot(normal)) + .22 * Math.max(0, fill.dot(normal)),
      ], i * 4)
    }

    for (let i = 0; i < vertices.length; i += 3) {
      const [a, b, c] = [vertices[i] * 4, vertices[i + 1] * 4, vertices[i + 2] * 4]
      const x0 = projection[a], y0 = projection[a + 1]
      const x1 = projection[b], y1 = projection[b + 1]
      const x2 = projection[c], y2 = projection[c + 1]
      const area = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0)
      if (area >= -.0001) continue
      const xMin = Math.max(0, Math.floor(Math.min(x0, x1, x2)))
      const xMax = Math.min(width - 1, Math.ceil(Math.max(x0, x1, x2)))
      const yMin = Math.max(0, Math.floor(Math.min(y0, y1, y2)))
      const yMax = Math.min(height - 1, Math.ceil(Math.max(y0, y1, y2)))
      const pale = (1 - opacity) * .25
      for (let y = yMin; y <= yMax; y++) {
        for (let x = xMin; x <= xMax; x++) {
          const q = ((x + .5 - x0) * (y2 - y0) - (y + .5 - y0) * (x2 - x0)) / area
          const r = ((x1 - x0) * (y + .5 - y0) - (y1 - y0) * (x + .5 - x0)) / area
          const p = 1 - q - r
          if (p < 0 || q < 0 || r < 0) continue
          const z = p * projection[a + 2] + q * projection[b + 2] + r * projection[c + 2]
          const pixel = y * width + x
          if (z >= depth[pixel] || z < -1) continue
          depth[pixel] = z
          const light = p * projection[a + 3] + q * projection[b + 3] + r * projection[c + 3]
          pixels[pixel * 4] = srgb(Math.min(1, color.r * light + pale))
          pixels[pixel * 4 + 1] = srgb(Math.min(1, color.g * light + pale))
          pixels[pixel * 4 + 2] = srgb(Math.min(1, color.b * light + pale))
          pixels[pixel * 4 + 3] = 255
        }
      }
    }
  })

  const png = spawnSync('ffmpeg', [
    '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', width + 'x' + height, '-i', '-',
    '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'png', '-',
  ], { input: pixels })
  if (png.status !== 0) throw new Error(png.stderr?.toString() || 'Unable to render the exhibit still')
  const temp = mkdtempSync(join(tmpdir(), 'homeostasis-still-'))
  try {
    const input = join(temp, 'view.png')
    writeFileSync(input, png.stdout)
    const webp = spawnSync('cwebp', ['-quiet', '-q', '88', input, '-o', out + '/exhibit-' + name + '.webp'],
      { encoding: 'utf8' })
    if (webp.status !== 0) throw new Error(webp.stderr || 'Unable to write the exhibit still')
  } finally {
    rmSync(temp, { recursive: true })
  }
}
