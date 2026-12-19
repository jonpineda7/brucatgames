import { useEffect, useRef, useState } from 'react'
import { chapters, choose, restore } from './game.js'
import './Palabras.css'

const key = 'brucatgames:palabras:v1'
const mascot = import.meta.env.BASE_URL + 'images/game-covers/palabras.png'
const assets = import.meta.env.BASE_URL + 'games/palabras/'

function readProgress() {
  try {
    return restore(JSON.parse(localStorage.getItem(key)))
  } catch {
    return restore(null)
  }
}

function shuffled(task) {
  const tiles = [...task.tiles]
  for (let end = tiles.length - 1; end > 0; end--) {
    const index = Math.floor(Math.random() * (end + 1))
    const temp = tiles[end]
    tiles[end] = tiles[index]
    tiles[index] = temp
  }
  if (tiles.length === task.answer.length && tiles.every((tile, index) => tile === task.answer[index])) {
    tiles.push(tiles.shift())
  }
  return tiles
}

function Challenge({ task, speak, onSolve, onNext, last, reactTo }) {
  const [tiles] = useState(() => shuffled(task))
  const [used, setUsed] = useState([])
  const [mistakes, setMistakes] = useState(0)
  const [hint, setHint] = useState(false)
  const [wrong, setWrong] = useState(null)
  const [transcript, setTranscript] = useState(false)
  const picked = used.map(index => tiles[index])
  const solved = picked.length === task.answer.length
  const next = task.answer[picked.length]
  const heading = useRef(null)
  const advance = useRef(null)
  useEffect(() => { heading.current.focus({ preventScroll: true }) }, [])
  useEffect(() => { if (solved) advance.current.focus() }, [solved])

  function select(index) {
    const result = choose(task, picked, tiles[index])
    if (result === picked) {
      reactTo('sorpresa')
      setMistakes(mistakes + 1)
      setWrong(index)
      setHint(true)
      return
    }
    setUsed([...used, index])
    setWrong(null)
    setHint(false)
    setMistakes(0)
    if (result.length === task.answer.length) {
      onSolve()
      reactTo('estrella')
    } else reactTo('acierto')
  }

  return (
    <div className="words-challenge">
      <div className="words-puzzle">
        <h2 tabIndex={-1} ref={heading}>{task.prompt}</h2>
        <span className="words-picture" aria-hidden="true">{task.icon}</span>
        {task.clue && <p className="words-clue">{task.clue}</p>}
        <div className="words-tools">
          <button onClick={() => speak(false, () => setTranscript(true))}>🔊 Escuchar</button>
          {!solved && <button onClick={() => setHint(true)}>💡 Pista</button>}
        </div>
        {transcript && <p role="status">Voz no disponible. {task.audio}</p>}
        {task.answer.length > 1 && <div className="words-slots" aria-label="Tu respuesta">
          {task.answer.map((part, index) => <span key={index}>{picked[index] || '·'}</span>)}
        </div>}
        {!solved && <div className="words-tiles">
          {tiles.map((tile, index) => (
            <button key={index} disabled={used.includes(index)} onClick={() => select(index)}
              className={wrong === index ? 'words-wrong' : mistakes >= 2 && tile === next ? 'words-help' : ''}>
              {tile}
            </button>
          ))}
        </div>}
        <div className="words-feedback" role="status">
          {solved ? <strong>★ ¡Muy bien! {task.answer.length === 1 ? task.answer[0] : task.audio}</strong> :
            hint ? <span>{wrong !== null && '¡Probemos otra vez! '}{task.hint} {mistakes >= 2 && `Busca «${next}».`}</span> :
            used.length > 0 && <strong>¡Así es! Sigue con la siguiente ficha.</strong>}
        </div>
        {solved && <button ref={advance} className="words-primary" onClick={onNext}>{last ? 'Terminar capítulo' : 'Siguiente'} →</button>}
      </div>
    </div>
  )
}

export default function Palabras() {
  const [progress, setProgress] = useState(readProgress)
  const [saved, setSaved] = useState(true)
  const [chapterIndex, setChapter] = useState(null)
  const [step, setStep] = useState(0)
  const [sound, setSound] = useState(true)
  const [reaction, setReaction] = useState(null)
  const currentVoice = useRef(null)
  const effect = useRef(null)
  const resetTimer = useRef(null)
  const chapter = chapters[chapterIndex]
  const task = chapter?.tasks[step]
  const total = progress.reduce((sum, count) => sum + count, 0)
  const firstOpen = chapters.findIndex((item, index) => progress[index] < item.tasks.length)
  const complete = firstOpen < 0

  function stopVoice() {
    currentVoice.current?.pause()
    currentVoice.current = null
  }
  function stopAudio() {
    stopVoice()
    effect.current?.pause()
    effect.current = null
    clearTimeout(resetTimer.current)
  }

  useEffect(() => {
    for (const face of ['feliz', 'sorpresa']) {
      const image = new Image()
      image.src = assets + face + '.png'
    }
    return stopAudio
  }, [])

  function reactTo(kind) {
    stopAudio()
    setReaction(previous => ({ kind, id: (previous?.id ?? 0) + 1 }))
    if (kind === 'sorpresa' || kind === 'acierto') {
      resetTimer.current = setTimeout(() => setReaction(null), 1100)
    }
    if (!sound) return
    const cue = new Audio(assets + kind + '.mp3')
    effect.current = cue
    function finishCue() {
      if (effect.current === cue && kind === 'estrella') speak(true)
    }
    cue.onended = finishCue
    cue.play().catch(finishCue)
  }

  function playClip(index, number, answer = false, unavailable) {
    stopVoice()
    if (!sound && !unavailable) return
    const suffix = answer && index === 4 ? '-respuesta' : ''
    const clip = new Audio(`${assets}${index + 1}-${number + 1}${suffix}.mp3?v=dora1`)
    currentVoice.current = clip
    clip.play().catch(() => {
      if (currentVoice.current === clip) unavailable?.()
    })
  }

  function speak(answer, unavailable) {
    effect.current?.pause()
    effect.current = null
    playClip(chapterIndex, step, answer, unavailable)
  }

  function start(index) {
    stopAudio()
    setReaction(null)
    const first = progress[index] === chapters[index].tasks.length ? 0 : progress[index]
    setChapter(index)
    setStep(first)
    playClip(index, first)
  }

  function advance() {
    stopAudio()
    setReaction(null)
    if (step + 1 < chapter.tasks.length) playClip(chapterIndex, step + 1)
    else reactTo('victoria')
    setStep(step + 1)
  }

  function solve() {
    const updated = progress.map((count, index) => index === chapterIndex ? Math.max(count, step + 1) : count)
    setProgress(updated)
    try {
      localStorage.setItem(key, JSON.stringify(updated))
      setSaved(true)
    } catch {
      setSaved(false)
    }
  }

  return (
    <section className="words" aria-label="BruCat y las palabras perdidas">
      <div className="words-bar">
        {chapter ? <button onClick={() => { stopAudio(); setReaction(null); setChapter(null) }}>← Capítulos</button> : <a href="#/infantil">← Juegos</a>}
        <span>⭐ {total} / 25</span>
        <button aria-pressed={sound} onClick={() => { stopAudio(); setReaction(null); setSound(!sound) }}>Sonido: {sound ? 'sí' : 'no'}</button>
      </div>
      {!saved && <p role="status">Tu avance solo se conservará durante esta partida.</p>}
      {!chapter ? <>
        <div className="words-scene words-welcome">
          <div>
            <h1>BruCat y las<br /><em>palabras perdidas</em></h1>
            <p>¡El viento se llevó las palabras de mi libro! Ayúdame a recuperar las 25 estrellas de sus páginas.</p>
            <button className="words-primary" onClick={() => start(complete ? 0 : firstOpen)}>
              {complete ? 'Volver a jugar' : total ? 'Continuar aventura' : '¡Vamos a jugar!'} →
            </button>
          </div>
          <img src={mascot} alt="BruCat, el gorila albino, abre un libro mágico" />
        </div>
        <h2>Elige un capítulo</h2>
        <div className="words-map">
          {chapters.map((item, index) => (
            <button key={item.name} onClick={() => start(index)}>
              <span aria-hidden="true">{item.icon}</span>
              <strong>{item.name}</strong>
              <small>⭐ {progress[index]} / {item.tasks.length}</small>
            </button>
          ))}
        </div>
      </> : <div className="words-scene words-play" data-reaction={reaction?.kind}>
        {reaction && <div key={reaction.id} className="words-burst" aria-hidden="true">
          {Array.from({ length: reaction.kind === 'sorpresa' ? 3 : 14 }, (_, index) => (
            <span key={index} style={{ '--angle': (index * 137) + 'deg', '--reach': (65 + index % 4 * 21) + 'px' }}>
              {reaction.kind === 'sorpresa' ? '?' : '★'}
            </span>
          ))}
        </div>}
        <div className="words-guide">
          <img key={reaction?.id} src={reaction ? assets + (reaction.kind === 'sorpresa' ? 'sorpresa.png' : 'feliz.png') : mascot}
            alt={reaction ? (reaction.kind === 'sorpresa' ? 'BruCat sorprendido' : 'BruCat feliz') : 'BruCat'} />
          <h1>{chapter.name}</h1>
          <p>{task ? `Reto ${step + 1} de ${chapter.tasks.length}` : '★ ★ ★ ★ ★'}</p>
        </div>
        {task ? <Challenge key={step} task={task} speak={speak} onSolve={solve} reactTo={reactTo}
          last={step === chapter.tasks.length - 1} onNext={advance} /> :
          <div className="words-puzzle words-finish" role="status">
            <span className="words-picture" aria-hidden="true">🏆</span>
            <h2>{complete ? '¡El libro está completo!' : '¡Capítulo recuperado!'}</h2>
            <p>{complete ? '¡Encontraste las 25 estrellas y devolviste las palabras a BruCat!' : 'Has conseguido las cinco estrellas de este capítulo.'}</p>
            {!complete && <button className="words-primary" onClick={() => start(firstOpen)}>Seguir la aventura →</button>}
            <button onClick={() => start(chapterIndex)}>Repetir capítulo</button>
          </div>}
      </div>}
    </section>
  )
}
