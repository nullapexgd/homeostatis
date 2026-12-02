import test from 'node:test'
import assert from 'node:assert/strict'
import { buildAtlas } from '../../src/anatomy/geometry.ts'
import { structures } from '../../src/anatomy/types.ts'
import { curriculum, organById } from '../../src/education/curriculum.ts'
import { references } from '../../src/education/references.ts'
import { missions } from '../../src/simulation/scenarios.ts'

test('each curriculum entry has organs, examples, a related mission, references and model geometry', () => {
  assert.equal(curriculum.length, 10)
  assert.equal(new Set(curriculum.map((system) => system.id)).size, 10)
  assert.deepEqual(Object.keys(structures).sort(), Object.keys(organById).sort())
  for (const system of curriculum) {
    assert.ok(system.organs.length && system.connections.length && system.references.length)
    assert.ok(system.functions && system.homeostasis && system.example && system.gameplay)
    assert.ok(missions[system.mission - 1].systems.includes(system.id))
    assert.ok(system.references.every((ref) => references[ref].url.startsWith('https://')))
    for (const organ of system.organs) assert.equal(structures[organ][0], system.id)
  }
})

test('every mesh survives merging and geometry meets Low triangle and draw budgets', () => {
  for (const quality of ['low', 'medium', 'high'] as const) {
    const atlas = buildAtlas(quality)
    try {
      assert.deepEqual(atlas.meshes.map(({ name }) => name).sort(), Object.keys(structures).sort())
      let triangleCount = 0
      for (const mesh of atlas.meshes) {
        const index = mesh.geometry.getIndex()
        assert.ok(index && index.count > 0, mesh.name)
        const position = mesh.geometry.getAttribute('position')
        assert.ok(position.array.every(Number.isFinite), mesh.name)
        triangleCount += index.count / 3
      }
      if (quality === 'low') {
        assert.ok(triangleCount < 75_000)
        assert.ok(atlas.meshes.length + 1 < 50)
      }
    } finally {
      atlas.dispose()
    }
  }
})
