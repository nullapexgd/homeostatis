import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { Box3, Mesh, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const read = (file: string) => readFileSync(new URL('../../public/' + file, import.meta.url))
const manifest = JSON.parse(read('credits/exhibit-assets.json').toString('utf8'))
const bytes = read('models/exhibit-v1.glb')
const glb = await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer, '')
glb.scene.updateMatrixWorld(true)
const meshes = glb.scene.getObjectsByProperty('isMesh', true) as Mesh[]

test('the landing exhibit ships a bounded, credited atlas with actual indexed organ geometry', () => {
  assert.equal(bytes.length, manifest.bytes)
  assert.ok(bytes.length < 3_000_000)
  assert.equal(meshes.length, 12)
  assert.equal(meshes.reduce((total, mesh) => total + mesh.geometry.index!.count / 3, 0), manifest.triangles)
  assert.ok(manifest.triangles < 75_000)
  assert.equal(manifest.sourceAssets.length, 2)
  for (const id of ['heart', 'lungs', 'brain', 'arteries', 'ribs']) {
    const mesh = glb.scene.getObjectByName(id) as Mesh
    assert.ok(mesh.geometry.index!.count > 1000, id)
    assert.ok(mesh.geometry.getAttribute('position').array.every(Number.isFinite), id)
  }
  const bounds = (id: string) => new Box3().setFromObject(glb.scene.getObjectByName(id)!)
  const heart = bounds('heart')
  const lungs = bounds('lungs')
  assert.ok(heart.min.x > lungs.min.x && heart.max.x < lungs.max.x)
  assert.ok(bounds('brain').min.y > lungs.max.y)
})

test('the exported exterior omits the frontal pelvis and each static chapter exists', () => {
  const skin = glb.scene.getObjectByName('skin') as Mesh
  const position = skin.geometry.getAttribute('position')
  const vertex = new Vector3()
  let pelvicSamples = 0
  for (let i = 0; i < position.count; i++) {
    vertex.fromBufferAttribute(position, i).applyMatrix4(skin.matrixWorld)
    if (vertex.y >= .65 && vertex.y <= .88) {
      pelvicSamples++
      assert.ok(vertex.x < -.07)
    }
  }
  assert.ok(pelvicSamples > 0)
  for (const name of ['outside', 'inside', 'heart', 'lungs', 'brain', 'balance', 'soccer']) {
    const image = read('diagrams/exhibit-' + name + '.webp')
    assert.equal(image.toString('ascii', 8, 12), 'WEBP')
    assert.ok(image.length < 50_000)
  }
})
