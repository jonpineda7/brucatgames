const skillsByGame = {
  conteo: ['Matemáticas'],
  palabras: ['Lenguaje y comprensión'],
  memory: ['Memoria y atención'],
  'conecta-colores': ['Lógica y razonamiento'],
  math: ['Matemáticas'],
  detective: ['Observación', 'Lenguaje y comprensión'],
  'ultima-mordida': ['Lógica y razonamiento', 'Lenguaje y comprensión'],
}

export const learningGroups = [
  {
    age: '4–5',
    name: 'Exploradores',
    image: 'exploradores.png',
    activities: [
      { id: 'conteo', tip: 'Toca cada banana, escucha el número y descubre cuántas hay. Empieza del 1 al 5.' },
      { id: 'palabras', tip: 'Escucha las palabras en la Isla de las vocales e identifica el primer sonido.' },
      { id: 'memory', tip: 'Busca las seis parejas en familia. Di en voz alta qué ves en cada carta.' },
      { id: 'conecta-colores', tip: 'Empieza en el nivel 1. Señala los puntos del mismo color antes de unirlos.' },
    ],
  },
  {
    age: '6–7',
    name: 'Aventureros',
    image: 'aventureros.png',
    activities: [
      { id: 'palabras', tip: 'Une sílabas en el Bosque de las sílabas y arma palabras en el puente.' },
      { id: 'math', tip: 'En Personalizar, elige Sumas y Novato para practicar con apoyo visual.' },
      { id: 'detective', tip: 'Lee las pistas con ayuda y busca los objetos del primer caso.' },
      { id: 'conecta-colores', tip: 'Imagina el camino de cada pareja antes de dibujar las líneas.' },
    ],
  },
  {
    age: '8–9',
    name: 'Superdetectives',
    image: 'superdetectives.png',
    activities: [
      { id: 'palabras', tip: 'Ordena frases en la ciudad y descubre las pistas del Templo de los cuentos.' },
      { id: 'ultima-mordida', tip: 'Lee las pistas y explica por qué cada plato va con su invitado.' },
      { id: 'math', tip: 'En Personalizar, elige Multiplicaciones y Audaz para practicar las tablas.' },
      { id: 'detective', tip: 'Relaciona las pistas y explica qué evidencia resuelve el misterio.' },
    ],
  },
  {
    age: '10–12',
    name: 'Estrategas',
    image: 'estrategas.png',
    activities: [
      { id: 'math', tip: 'En Personalizar, prueba Divisiones y Guerrero. Comprueba tus resultados multiplicando.' },
    ],
  },
]

export function recommendations(group, games, skill = null) {
  return group.activities
    .map(({ id, tip }) => ({ game: games.find(game => game.id === id), tip, skills: skillsByGame[id] }))
    .filter(item => item.game && (!skill || item.skills.includes(skill)))
}
