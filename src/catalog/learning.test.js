import test from 'node:test'
import assert from 'node:assert/strict'
import { availableGames } from './catalog.js'
import { learningGroups, recommendations } from './learning.js'

test('cada filtro devuelve únicamente actividades de su habilidad y edad', () => {
  const skills = new Set()
  for (const group of learningGroups) {
    const entries = recommendations(group, availableGames())
    for (const entry of entries) {
      assert.ok(entry.skills.length)
      for (const skill of entry.skills) {
        skills.add(skill)
        const filtered = recommendations(group, availableGames(), skill)
        assert.deepEqual(filtered, entries.filter(item => item.skills.includes(skill)))
      }
    }
  }
  assert.equal(skills.size, 5)
})

test('cada tramo ofrece juegos disponibles, sin duplicados y con una actividad concreta', () => {
  assert.deepEqual(learningGroups.map(group => group.age), ['4–5', '6–7', '8–9', '10–12'])
  for (const group of learningGroups) {
    const games = recommendations(group, availableGames())
    assert.equal(games.length, group.activities.length)
    assert.ok(games.length > 0)
    assert.equal(new Set(games.map(item => item.game.id)).size, games.length)
    assert.ok(games.every(item => item.tip && item.game.href))
    assert.deepEqual(recommendations(group, []), [])
  }
})
