import { useEffect, useRef, useState } from 'react'
import { choices, mark, names, restore, rounds, shuffle } from './game.js'
import './Conteo.css'

const base = import.meta.env.BASE_URL
const key = 'brucatgames:conteo:v1'
const mascot = base + 'images/game-covers/conteo.png'
const happy = base + 'games/palabras/feliz.png'
const surprised = base + 'games/palabras/sorpresa.png'

function readProgress() {
  try {
    return restore(JSON.parse(localStorage.getItem(key)))
  } catch {
    return []
  }
}

function useNarration() {
  const [enabled, setEnabled] = useState(true)
  const [failed, setFailed] = useState(false)
  const current = useRef(null)
  const queue = useRef([])

  function stop() {
    queue.current = []
    current.current?.pause()
    current.current = null
  }
  useEffect(() => stop, [])

  function playNext() {
    const file = queue.current.shift()
    if (!file) return
    const clip = new Audio(base + 'games/' + file + '.mp3')
    current.current = clip
    clip.onended = () => {
      if (current.current !== clip) return
      current.current = null
      playNext()
    }
    clip.play().catch(() => {
      if (current.current !== clip) return
      stop()
      setFailed(true)
    })
  }

  function say(...files) {
    stop()
    if (!enabled) return
    setFailed(false)
    queue.current = files
    playNext()
  }

  function count(number, last) {
    if (!enabled) return
    if (!current.current?.src.match(/conteo\/\d+\.mp3$/)) stop()
    queue.current.push('conteo/' + number)
    if (last) queue.current.push('conteo/elige')
    if (!current.current) playNext()
  }

  function toggle() {
    stop()
    setEnabled(!enabled)
    setFailed(false)
  }
  return { enabled, failed, stop, toggle, say, count }
}

function CountBoard({ target, voice, onWin, onNext, last }) {
  const [answers] = useState(() => choices(target))
  const [picked, setPicked] = useState([])
  const [errors, setErrors] = useState(0)
  const [won, setWon] = useState(false)
  const [reaction, setReaction] = useState(false)
  const ready = picked.length === target
  const nextButton = useRef(null)
  const heading = useRef(null)
  useEffect(() => { heading.current.focus({ preventScroll: true }) }, [])
  useEffect(() => { if (won) nextButton.current.focus({ preventScroll: true }) }, [won])
  useEffect(() => {
    if (!reaction) return
    const timer = setTimeout(() => setReaction(false), 1000)
    return () => clearTimeout(timer)
  }, [reaction, errors])

  function collect(index) {
    const updated = mark(picked, index)
    if (updated === picked) return
    setPicked(updated)
    voice.count(updated.length, updated.length === target)
  }

  function answer(number) {
    if (number !== target) {
      setErrors(errors + 1)
      setReaction(true)
      voice.say('palabras/sorpresa', 'conteo/ayuda', 'conteo/' + target)
      return
    }
    setWon(true)
    onWin(target)
    voice.say('palabras/estrella', 'conteo/' + target, 'conteo/bien')
  }

  function recount() {
    setPicked([])
    setReaction(false)
    voice.say('conteo/toca')
  }

  function repeat() {
    if (ready) voice.say('conteo/' + target, 'conteo/elige')
    else if (picked.length) voice.say('conteo/' + picked.length, 'conteo/sigue')
    else voice.say('conteo/toca')
  }

  return (
    <div className="count-board">
      <div className="count-guide">
        <img className={won ? 'count-happy' : reaction ? 'count-oops' : ''}
          src={won ? happy : reaction ? surprised : mascot} alt="BruCat" />
        <h1 ref={heading} tabIndex={-1}>
          {won ? '¡Las contaste todas!' : ready ? '¿Cuántas bananas hay?' : 'Toca cada banana'}
        </h1>
        {!won && voice.enabled && <button onClick={repeat} aria-label="Escuchar otra vez">🔊</button>}
      </div>
      <div className="count-panel">
        <div className="count-fruit" style={{ '--columns': Math.min(target, 5) }}>
          {Array.from({ length: target }, (_, index) => {
            const order = picked.indexOf(index) + 1
            return (
              <button key={index} disabled={!!order} aria-label={order ? `Contada: ${order}` : `Contar banana de la casilla ${index + 1}`}
                onClick={() => collect(index)}>
                <span aria-hidden="true">🍌</span>
                {order > 0 && (!ready || won || errors > 0) && <b>{order}</b>}
              </button>
            )
          })}
        </div>
        <div role="status" className="count-message">
          {won ? <strong>⭐ {target} · {names[target - 1]}</strong> :
            !ready ? (picked.length ? `${picked.length} · ${names[picked.length - 1]}` : '¡Contemos juntos!') :
              errors ? `Hay ${target}. Busca el ${target}.` : 'Elige el número'}
        </div>
        {ready && !won && <div className="count-answers">
          {answers.map(number => (
            <button key={number} className={errors >= 2 && number === target ? 'count-hint' : ''}
              onClick={() => answer(number)}>{number}</button>
          ))}
        </div>}
        {won ? <button ref={nextButton} className="count-primary" onClick={onNext}>{last ? 'Ver mi premio' : 'Siguiente'} →</button> :
          picked.length > 0 && <button className="count-retry" onClick={recount}>↻ Contar otra vez</button>}
      </div>
    </div>
  )
}

export default function Conteo() {
  const [stars, setStars] = useState(readProgress)
  const [saved, setSaved] = useState(true)
  const [route, setRoute] = useState(null)
  const [step, setStep] = useState(0)
  const voice = useNarration()
  const target = route?.[step]
  const nextGroup = rounds.find(group => group.some(number => !stars.includes(number)))
  const allDone = stars.length === 20

  function start(group) {
    const pending = group.findIndex(number => !stars.includes(number))
    setRoute(group)
    setStep(Math.max(0, pending))
    voice.say('conteo/toca')
  }

  function award(number) {
    const updated = mark(stars, number)
    setStars(updated)
    try {
      localStorage.setItem(key, JSON.stringify(updated))
      setSaved(true)
    } catch {
      setSaved(false)
    }
  }

  function advance() {
    setStep(step + 1)
    if (step + 1 === route.length) voice.say('palabras/victoria', allDone ? 'conteo/fin' : 'conteo/tramo')
    else voice.say('conteo/toca')
  }

  return (
    <section className="count-game" aria-label="Cuenta con BruCat">
      <div className="count-bar">
        {route ? <button onClick={() => { voice.stop(); setRoute(null) }}>← Mapa</button> : <a href="#/infantil">← Juegos</a>}
        <strong>⭐ {stars.length} / 20</strong>
        <button aria-pressed={voice.enabled} onClick={voice.toggle}>Sonido: {voice.enabled ? 'sí' : 'no'}</button>
      </div>
      {voice.failed && <p role="status">No se pudo reproducir la voz. Puedes seguir contando en pantalla.</p>}
      {!saved && <p role="status">Las estrellas se conservarán durante esta partida.</p>}
      <div className="count-scene">
        {!route ? <div className="count-welcome">
          <img src={mascot} alt="BruCat con su canasta de bananas" />
          <div>
            <h1>Cuenta con <em>BruCat</em></h1>
            <p>¡Vamos a recoger bananas del 1 al 20!</p>
            <button className="count-primary" onClick={() => start(nextGroup ?? shuffle(rounds[0]))}>
              {allDone ? 'Jugar otra vez' : stars.length ? 'Continuar' : '¡A contar!'} →
            </button>
          </div>
        </div> : target ?
          <CountBoard key={target} target={target} voice={voice} onWin={award} onNext={advance} last={step === route.length - 1} /> :
          <div className="count-result">
            <img src={happy} className="count-happy" alt="BruCat celebra contigo" />
            <div className="count-panel">
              <h1>{allDone ? '¡Del 1 al 20!' : '¡Cinco números aprendidos!'}</h1>
              <p aria-label="Cinco estrellas">⭐ ⭐ ⭐ ⭐ ⭐</p>
              {nextGroup && <button className="count-primary" onClick={() => start(nextGroup)}>Continuar →</button>}
              <button onClick={() => start(shuffle(route))}>🔀 Repasar en otro orden</button>
            </div>
          </div>}
      </div>
      {!route && <div className="count-map">
        {rounds.map(group => (
          <button key={group[0]} onClick={() => start(group)}>
            <strong>{group[0]} – {group.at(-1)}</strong>
            <span>⭐ {group.filter(number => stars.includes(number)).length} / 5</span>
          </button>
        ))}
      </div>}
    </section>
  )
}
