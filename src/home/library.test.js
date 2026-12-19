import test from 'node:test'
import assert from 'node:assert/strict'
import { createLibrary } from './library.js'

test('favoritos y último juego sobreviven a una recarga y se actualizan por separado', () => {
  const data = new Map()
  const storage = { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) }
  const first = createLibrary(storage)
  first.toggle('memory')
  first.visit('math')
  const next = createLibrary(storage)
  assert.ok(next.isFavorite('memory'))
  assert.equal(next.lastGame(), 'math')
  next.toggle('memory')
  assert.equal(first.isFavorite('memory'), false)
  assert.equal(first.lastGame(), 'math')
})

test('sin almacenamiento persistente se conserva la selección en memoria', () => {
  const library = createLibrary(null)
  library.toggle('math')
  library.visit('memory')
  assert.ok(library.isFavorite('math'))
  assert.equal(library.lastGame(), 'memory')
  library.toggle('math')
  assert.equal(library.isFavorite('math'), false)
})
