import { gzipSync } from 'node:zlib'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { buildAtlas } from '../src/anatomy/geometry.ts'
import { exhibitViews } from '../src/anatomy/exhibitScene.ts'

const assets = readdirSync('dist/assets')
const file = (name) => readFileSync('dist/assets/' + name)
const gzip = (name) => gzipSync(file(name)).length
const route = (filter) => statSync('dist/index.html').size + assets.filter(filter).reduce((size, name) => size + gzip(name), 0)
const shell = (name) => name.startsWith('index-')
const exhibitCode = (name) => /^(exhibitScene|BufferGeometryUtils)-/.test(name)
const onRead = (name) => shell(name) || /^(Education|Explore|scenarios|curriculum)-/.test(name)
const model = readFileSync('dist/models/exhibit-v1.glb')
const openingStill = statSync('dist/diagrams/exhibit-outside.webp').size
const exhibit = JSON.parse(readFileSync('dist/credits/exhibit-assets.json', 'utf8'))
console.log('Build and exhibit sizes in bytes', {
  initialShellGzip: route(shell),
  openingStill,
  deferred3DCodeGzip: assets.filter(exhibitCode).reduce((n, name) => n + gzip(name), 0),
  exhibitGlb: model.length,
  exhibitGlbGzip: gzipSync(model).length,
  teacherGzip: route(onRead),
})
console.log('Exhibit', {
  totalTriangles: exhibit.triangles,
  keyframes: exhibitViews.map(({ layers }, chapter) => {
    const parts = exhibit.parts.filter((part) => (layers[part.id] ?? 0) > .025)
    return { chapter: chapter + 1, meshes: parts.length, triangles: parts.reduce((n, part) => n + part.triangles, 0) }
  }),
})
for (const quality of ['low', 'medium', 'high']) {
  const start = performance.now()
  const atlas = buildAtlas(quality)
  let triangles = 0, attributes = 0
  for (const mesh of atlas.meshes) {
    const index = mesh.geometry.getIndex()
    triangles += index.count / 3
    attributes += index.array.byteLength
    for (const attribute of Object.values(mesh.geometry.attributes)) attributes += attribute.array.byteLength
  }
  console.log(quality, {
    meshes: atlas.meshes.length, triangles, attributes, buildMs: +(performance.now() - start).toFixed(1),
  })
  atlas.dispose()
}
