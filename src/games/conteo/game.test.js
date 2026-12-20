import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { choices, mark, restore, rounds } from './game.js'
import { learningGroups, recommendations } from '../../catalog/learning.js'
import { availableGames } from '../../catalog/catalog.js'

test('los cuatro recorridos cubren del 1 al 20 con audio y opciones distintas', () => {
  assert.deepEqual(rounds.flat(), Array.from({ length: 20 }, (_, index) => index + 1))
  for (const number of rounds.flat()) {
    assert.ok(existsSync(`public/games/conteo/${number}.mp3`))
    const answers = choices(number)
    assert.ok(answers.includes(number))
    assert.equal(new Set(answers).size, number <= 5 ? 2 : 3)
    assert.ok(answers.every(answer => answer >= 1 && answer <= 20))
  }
})

test('los toques repetidos no cuentan dos veces y se descartan datos inválidos', () => {
  assert.deepEqual(mark([2], 2), [2])
  assert.deepEqual(mark([2], 0), [2, 0])
  assert.deepEqual(restore([2, 2, -1, 21, 5, '6']), [2, 5])
  assert.deepEqual(restore(null), [])
})

test('Exploradores ofrece conteo en Matemáticas', () => {
  const games = recommendations(learningGroups[0], availableGames(), 'Matemáticas')
  assert.ok(games.some(item => item.game.id === 'conteo'))
})
