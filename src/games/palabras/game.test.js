import test from 'node:test'
import assert from 'node:assert/strict'
import { chapters, choose, restore } from './game.js'

test('los 25 desafíos tienen solución con las fichas disponibles', () => {
  assert.equal(chapters.length, 5)
  for (const chapter of chapters) {
    assert.equal(chapter.tasks.length, 5)
    for (const task of chapter.tasks) {
      const pieces = [...task.tiles]
      let picked = []
      for (const answer of task.answer) {
        const index = pieces.indexOf(answer)
        assert.notEqual(index, -1)
        pieces.splice(index, 1)
        picked = choose(task, picked, answer)
      }
      assert.deepEqual(picked, task.answer)
      assert.ok(task.audio && task.hint)
    }
  }
})

test('un error conserva las fichas correctas y un guardado inválido se descarta', () => {
  const task = chapters[2].tasks[0]
  const start = [task.answer[0]]
  assert.deepEqual(choose(task, start, '¡!'), start)
  assert.deepEqual(restore([2, -1, 12, null, 5]), [2, 0, 0, 0, 5])
  assert.deepEqual(restore(null), [0, 0, 0, 0, 0])
})
