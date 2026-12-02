import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { BufferAttribute, BufferGeometry, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three'
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer'

const [bodyPartsDirectory, organFile] = process.argv.slice(2)
if (!bodyPartsDirectory || !organFile) {
  throw new Error('Usage: node scripts/convert-exhibit.mjs <BodyParts3D OBJ directory> <Anatomy Explorer organs.glb>')
}

await MeshoptSimplifier.ready
const bodyPartsSource = 'https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/partof_BP3D_4.0_obj_99.zip'
const organSource = 'https://anatomy-explorer-arian.netlify.app/models/organs.glb'
const archive = new Map()
for (const file of readdirSync(bodyPartsDirectory).filter((name) => /^FJ\d+M?\.obj$/.test(name))) {
  const path = join(bodyPartsDirectory, file)
  const head = readFileSync(path, 'utf8').slice(0, 850)
  const name = head.match(/English name : (.+)/)?.[1]?.trim()
  const concept = head.match(/Concept ID : (FMA\d+)/)?.[1]
  if (name && concept) archive.set(file.slice(0, -4), { file, name, concept })
}

const organBytes = readFileSync(organFile)
const allOrgans = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(
  organBytes.buffer.slice(organBytes.byteOffset, organBytes.byteOffset + organBytes.byteLength), '',
)
allOrgans.scene.updateMatrixWorld(true)
const organNodes = new Map(allOrgans.scene.children.map((node) => [node.name.replaceAll('_', ' '), node]))
const ids = (a, b) => Array.from({ length: b - a + 1 }, (_, index) => 'FJ' + (a + index))
const find = (rule) => [...archive].filter(([, item]) => rule.test(item.name)).map(([id]) => id)

const pieces = [
  { id: 'skin', ids: ['FJ2810'], color: '#b89b8b', roughness: .8, triangles: 14000, error: .0025 },
  { id: 'ribs', ids: [...find(/^(?:Left|Right) \w+ rib$/i), 'FJ3178', 'FJ3237', 'FJ3362'], color: '#c9b9a0', roughness: .86, triangles: 3500, error: .008 },
  { id: 'skeleton', ids: [...ids(3154, 3177), 'FJ3279', 'FJ3384', 'FJ3393', ...find(/^(?:Left|Right) (?:femur|tibia|fibula|humerus|radius|ulna|hip bone|calcaneus|\w+ metacarpal bone|.*phalanx of .*|\w+ metatarsal(?: bone)?)$/i)],
    color: '#d0bf9f', roughness: .9, triangles: 6400, error: .013 },
  { id: 'skull', ids: ['FJ3200', 'FJ3289', ...find(/^(?:Occipital bone|Left parietal bone|Right parietal bone|Left temporal bone|Right temporal bone|Left zygomatic bone|Right zygomatic bone)$/i)],
    color: '#d0bf9f', roughness: .86, triangles: 2600, error: .01 },
  { id: 'brain', ids: find(/^(?:Left |Right )?(?:\w+(?: \w+)? gyrus|superior parietal lobule|occipital lobe|cerebellum|pons|midbrain|medulla oblongata|white matter of (?:left|right) cerebral hemisphere)$/i).filter(id => /^FJ17|^FJ18/.test(id)),
    color: '#b8796b', roughness: .66, triangles: 13000, error: .0065 },
  { id: 'heart', nodes: ['Right atrium', 'Right ventricle', 'Left atrium', 'Left ventricle'], color: '#a54f49', roughness: .56, triangles: 4900, error: .006 },
  { id: 'lungs', nodes: ['Superior lobe of right lung', 'Middle lobe of right lung', 'Inferior lobe of right lung', 'Superior lobe of left lung', 'Inferior lobe of left lung'], color: '#c99086', roughness: .73, triangles: 6200, error: .006 },
  { id: 'airway', ids: ['FJ2541', 'FJ2539'], nodes: ['Left main bronchus'], color: '#c1a493', roughness: .78, triangles: 1500, error: .009 },
  { id: 'arteries', ids: ['FJ3411', 'FJ3413', 'FJ3427', 'FJ2631', 'FJ2645', 'FJ2646', 'FJ2647', 'FJ2671'], color: '#a65349', roughness: .64, triangles: 2900, error: .007 },
  { id: 'veins', ids: ['FJ3441', 'FJ3645', 'FJ3659', 'FJ2966', 'FJ2924', 'FJ3019'], color: '#86717e', roughness: .73, triangles: 2100, error: .01 },
  { id: 'liver', nodes: ['Liver'], color: '#805548', roughness: .67, triangles: 2300, error: .0045 },
  { id: 'gut', ids: ['FJ2564', 'FJ2566', 'FJ2567', 'FJ2572', 'FJ2573', ...ids(2574, 2628).filter((id) => archive.has(id))],
    color: '#bc8e79', roughness: .76, triangles: 4200, error: .013 },
]

const loader = new OBJLoader()
function clean(geometry, worldMatrix) {
  const position = geometry.getAttribute('position')
  const vertices = new Float32Array(position.count * 3)
  const point = new Vector3()
  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i)
    if (worldMatrix) point.applyMatrix4(worldMatrix)
    point.toArray(vertices, i * 3)
  }
  const cleaned = new BufferGeometry().setAttribute('position', new BufferAttribute(vertices, 3))
  if (geometry.index) cleaned.setIndex(new BufferAttribute(Uint32Array.from(geometry.index.array), 1))
  const welded = mergeVertices(cleaned, 0.000015)
  welded.setIndex(new BufferAttribute(Uint32Array.from(welded.index.array), 1))
  cleaned.dispose()
  return welded
}

function cutaway(position) {
  const vertices = []
  const cutDistance = (point) => {
    const pelvicMargin = Math.max(0, Math.min(1, (point.y - .55) / .09, (.99 - point.y) / .09))
    return point.x + .008 + pelvicMargin * .092
  }
  for (let i = 0; i < position.count; i += 3) {
    const triangle = [0, 1, 2].map((offset) => new Vector3().fromBufferAttribute(position, i + offset))
    const clipped = []
    for (let corner = 0; corner < 3; corner++) {
      const point = triangle[corner]
      const next = triangle[(corner + 1) % 3]
      const distance = cutDistance(point)
      const nextDistance = cutDistance(next)
      if (distance <= 0) clipped.push(point)
      if ((distance > 0) !== (nextDistance > 0)) {
        clipped.push(point.clone().lerp(next, distance / (distance - nextDistance)))
      }
    }
    for (let corner = 1; corner < clipped.length - 1; corner++) {
      for (const point of [clipped[0], clipped[corner], clipped[corner + 1]]) vertices.push(...point)
    }
  }
  return new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(vertices), 3))
}

function bodyPart(id, part) {
  const path = join(bodyPartsDirectory, id + '.obj')
  const source = readFileSync(path)
  const obj = loader.parse(source.toString('utf8'))
  const geometries = []
  obj.traverse((mesh) => {
    if (!mesh.isMesh) return
    const position = mesh.geometry.getAttribute('position')
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i) / 1000
      const y = position.getZ(i) / 1000 + .067
      const z = -position.getY(i) / 1000 - .098
      position.setXYZ(i, x, y, z)
    }
    geometries.push(clean(part === 'skin' ? cutaway(position) : mesh.geometry))
  })
  const entry = archive.get(id)
  return { geometry: mergeGeometries(geometries), input: { ...entry, bytes: source.length, source: 'BodyParts3D' } }
}

function organ(name) {
  const node = organNodes.get(name)
  if (!node?.isMesh) throw new Error('Expected licensed mesh: ' + name)
  const geometry = clean(node.geometry, node.matrixWorld)
  return { geometry, input: { name, source: 'Z-Anatomy via Anatomy Explorer' } }
}

function simplify(geometry, target, error) {
  const source = geometry.getAttribute('position').array
  const [indices, measuredError] = MeshoptSimplifier.simplify(geometry.index.array, source, 3, Math.min(target * 3, geometry.index.count), error)
  const [remap, vertexCount] = MeshoptSimplifier.compactMesh(indices)
  const compact = new Float32Array(vertexCount * 3)
  for (let old = 0; old < remap.length; old++) {
    const index = remap[old]
    if (index >= vertexCount) continue
    compact[index * 3] = source[old * 3]
    compact[index * 3 + 1] = source[old * 3 + 1]
    compact[index * 3 + 2] = source[old * 3 + 2]
  }
  const result = new BufferGeometry()
  result.setAttribute('position', new BufferAttribute(compact, 3))
  result.setIndex(new BufferAttribute(Uint16Array.from(indices), 1))
  return { geometry: result, error: measuredError }
}

const group = new Group()
group.name = 'HOMEOSTASIS exhibit'
const parts = []
for (const part of pieces) {
  const inputs = [...new Set(part.ids)].map((id) => bodyPart(id, part.id))
  for (const name of part.nodes ?? []) inputs.push(organ(name))
  const source = mergeGeometries(inputs.map((item) => item.geometry))
  const result = simplify(source, part.triangles, part.error)
  const geometry = result.geometry
  geometry.computeVertexNormals()
  geometry.computeBoundingBox()
  const center = geometry.boundingBox.getCenter(new Vector3())
  geometry.translate(-center.x, -center.y, -center.z)
  const material = new MeshStandardMaterial({ color: part.color, roughness: part.roughness, metalness: 0 })
  const mesh = new Mesh(geometry, material)
  mesh.name = part.id
  mesh.position.copy(center)
  group.add(mesh)
  parts.push({ id: part.id, sourceTriangles: source.index.count / 3, triangles: geometry.index.count / 3, relativeSimplificationError: result.error,
    center: center.toArray(), inputs: inputs.map((item) => item.input) })
  console.log(part.id, source.index.count / 3, '→', geometry.index.count / 3)
}

globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((data) => {
      this.result = data
      this.onloadend?.()
    })
  }
}
const model = Buffer.from(await new GLTFExporter().parseAsync(group, { binary: true }))
const triangles = parts.reduce((sum, part) => sum + part.triangles, 0)
if (triangles > 75_000 || model.length > 3_000_000) throw new Error('Exceeded the Low atlas budget: ' + triangles + ' triangles, ' + model.length + ' bytes')
writeFileSync('public/models/exhibit-v1.glb', model)
const manifest = {
  file: '/models/exhibit-v1.glb',
  bytes: model.length,
  triangles,
  sourceAssets: [
    { name: 'BodyParts3D 4.0 PART-OF OBJ archive', source: bodyPartsSource, license: 'https://creativecommons.org/licenses/by/4.0/',
      attribution: 'BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International',
      licenseNotice: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html' },
    { name: 'Anatomy Explorer organs.glb', source: organSource, bytes: organBytes.length, sha256: createHash('sha256').update(organBytes).digest('hex'),
      license: 'https://creativecommons.org/licenses/by-sa/4.0/',
      attribution: 'Z-Anatomy, Gauthier Kervyn and Marcin Zielinski, CC BY-SA 4.0. Anatomy Explorer conversion, ArianArsenal, CC BY-SA 4.0. Derived from BodyParts3D, © The Database Center for Life Science, CC BY-SA 2.1 Japan.',
      licenseNotice: 'https://github.com/ArianArsenal/anatomy-explorer/blob/main/CREDITS.md',
      upstreamLicenseNotice: 'https://github.com/Z-Anatomy/Models-of-human-anatomy/blob/master/License.txt' },
  ],
  combinedAssetLicense: 'https://creativecommons.org/licenses/by-sa/4.0/',
  modifications: ['Selected named source meshes. Excluded separately credited brain, kidney and inner-ear meshes.',
    'Aligned archive coordinates to the Z-Anatomy frame using trachea and digestive landmarks. Grouped, welded, simplified and recalculated normals.',
    'Clipped the skin mesh to the outer side for the cutaway and omitted the frontal pelvic exterior. Recolored tissues using texture-free materials.'],
  parts,
}
writeFileSync('public/credits/exhibit-assets.json', JSON.stringify(manifest, null, 2) + '\n')
