export const rounds = Array.from({ length: 4 }, (_, group) =>
  Array.from({ length: 5 }, (_, position) => group * 5 + position + 1)
)

export const names = [
  'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez',
  'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte',
]

export function shuffle(values) {
  const result = [...values]
  for (let end = result.length - 1; end > 0; end--) {
    const index = Math.floor(Math.random() * (end + 1))
    const last = result[end]
    result[end] = result[index]
    result[index] = last
  }
  return result
}

export function choices(target) {
  const nearby = rounds.flat().filter(value => value !== target && Math.abs(value - target) <= 3)
  return shuffle([target, ...shuffle(nearby).slice(0, target <= 5 ? 1 : 2)])
}

export function mark(items, item) {
  return items.includes(item) ? items : [...items, item]
}

export function restore(value) {
  return Array.isArray(value) ? rounds.flat().filter(number => value.includes(number)) : []
}
