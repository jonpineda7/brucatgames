function vowel(icon, word, options) {
  return {
    icon, audio: word, prompt: '¿Con qué vocal empieza?',
    clue: '＿' + word.slice(1), answer: [word[0]], tiles: [...options],
    hint: 'Escucha el primer sonido de ' + word.toLowerCase() + '.',
  }
}

function build(icon, parts, hint) {
  const answer = parts.split('-')
  return { icon, answer, tiles: answer, audio: answer.join(''), prompt: 'Ordena las sílabas', hint }
}

function spell(icon, word, hint) {
  return { icon, audio: word, answer: [...word], tiles: [...word], prompt: 'Forma la palabra', hint }
}

function sentence(icon, phrase, hint) {
  const answer = phrase.split(' ')
  return { icon, audio: phrase, answer, tiles: answer, prompt: 'Ordena la frase', hint }
}

function story(icon, clue, prompt, solution, distractors, hint) {
  return { icon, clue, prompt, audio: clue + ' ' + prompt, answer: [solution], tiles: [solution, ...distractors], hint }
}

export const chapters = [
  { name: 'Isla de las vocales', icon: '🏝️', tasks: [
    vowel('🐝', 'ABEJA', 'EAO'), vowel('🐘', 'ELEFANTE', 'EUI'),
    vowel('🏝️', 'ISLA', 'OIA'), vowel('🐻', 'OSO', 'UOE'), vowel('🍇', 'UVA', 'AIU'),
  ] },
  { name: 'Bosque de las sílabas', icon: '🌳', tasks: [
    build('🌙', 'LU-NA', 'Brilla de noche. Empieza como luz.'),
    build('🐱', 'GA-TO', 'Hace miau. Empieza como gallina.'),
    build('🍅', 'TO-MA-TE', 'Es rojo y empieza como toro.'),
    build('👟', 'ZA-PA-TO', 'Va en el pie. Empieza como zanahoria.'),
    build('🦋', 'MA-RI-PO-SA', 'Tiene alas de colores y empieza como mano.'),
  ] },
  { name: 'Puente de las palabras', icon: '🌉', tasks: [
    spell('☀️', 'SOL', 'Nos da luz y calor.'),
    spell('🐟', 'PEZ', 'Nada y tiene aletas.'),
    spell('🏠', 'CASA', 'Tiene puertas y ventanas.'),
    spell('🌷', 'FLOR', 'Tiene pétalos y un tallo.'),
    spell('🚢', 'BARCO', 'Navega por el mar.'),
  ] },
  { name: 'Ciudad de las frases', icon: '🏘️', tasks: [
    sentence('🐶', 'El perro ladra', '¿Quién ladra?'),
    sentence('🐸', 'La rana salta', '¿Quién salta?'),
    sentence('📖', 'BruCat lee un cuento', 'Empieza con el nombre del lector.'),
    sentence('🪺', 'El pájaro hace su nido', '¿Qué construye el pájaro?'),
    sentence('🌱', 'La lluvia riega las plantas', '¿Qué cae del cielo?'),
  ] },
  { name: 'Templo de los cuentos', icon: '🏛️', tasks: [
    story('🗝️', 'BruCat encontró una llave bajo una piedra. Con ella abrió un cofre.', '¿Dónde estaba la llave?', 'Bajo una piedra', ['En el cofre', 'En un árbol'], 'Busca la primera oración.'),
    story('🌧️', 'El cielo se oscureció. BruCat abrió su paraguas justo antes de que cayeran las primeras gotas.', '¿Por qué abrió el paraguas?', 'Iba a llover', ['Tenía sueño', 'Quería nadar'], 'Piensa en las gotas.'),
    story('🛶', 'Primero BruCat cruzó el río en canoa. Después caminó hasta una cueva y encendió su linterna.', '¿Qué hizo antes de caminar?', 'Cruzó el río', ['Entró en la cueva', 'Encendió la linterna'], 'Busca la palabra primero.'),
    story('🍎', 'Lila olvidó su almuerzo. BruCat partió su manzana en dos y le dio la mitad.', '¿Cómo actuó BruCat?', 'Con generosidad', ['Con enojo', 'Con miedo'], 'Fíjate en lo que compartió.'),
    story('📚', 'Al reunir las palabras, las páginas volvieron a brillar. BruCat invitó a sus amigos a escuchar el final.', '¿Qué hará BruCat ahora?', 'Leerá en voz alta', ['Cerrará la biblioteca', 'Saldrá a pescar'], 'Sus amigos quieren escuchar la historia.'),
  ] },
]

export function choose(task, picked, tile) {
  return task.answer[picked.length] === tile ? [...picked, tile] : picked
}

export function restore(value) {
  return chapters.map((chapter, index) => {
    const count = value?.[index]
    return Number.isInteger(count) && count >= 0 && count <= chapter.tasks.length ? count : 0
  })
}
