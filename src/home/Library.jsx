import { useEffect, useSyncExternalStore } from 'react'
import { library } from './library.js'
import './Library.css'

export function GameVisit({ id }) {
  useEffect(() => {
    library.visit(id)
  }, [id])
  return null
}

export function FavoriteCard({ game, selected, children }) {
  return (
    <div className="favorite-card">
      {children}
      <button className="favorite-toggle" aria-label={`Favorito: ${game.title}`}
        aria-pressed={selected} onClick={() => library.toggle(game.id)}>
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill={selected ? 'currentColor' : 'none'}>
          <path d="M12 21 3.8 13C-2 7 5.7-1 12 5.8 18.3-1 26 7 20.2 13Z" />
        </svg>
      </button>
    </div>
  )
}

export function FavoriteFilter({ active, count, onChange }) {
  const temporary = useSyncExternalStore(library.subscribe, library.temporary)
  return (
    <div className="favorite-filter">
      <button aria-pressed={active} onClick={() => onChange(!active)}>Mis favoritos ({count})</button>
      {active && !count && <p role="status">Marca el corazón de un juego para guardarlo aquí. <button onClick={() => onChange(false)}>Ver juegos</button></p>}
      {temporary && <p role="status">El navegador solo permite guardar tus preferencias durante esta visita.</p>}
    </div>
  )
}

export function ContinuePlaying({ games }) {
  const lastId = useSyncExternalStore(library.subscribe, library.lastGame)
  const game = games.find(item => item.id === lastId)
  if (!game) return null
  const freshRound = game.id === 'memory' || game.id === 'gorila-loco'
  return (
    <a className="recent-game" href={game.href}>
      <img src={`${import.meta.env.BASE_URL}images/game-covers/${game.image}`} alt="" width="72" height="72" />
      <div><span>Continuar jugando</span><h2>{game.title}</h2></div>
      <strong>{freshRound ? 'Nueva partida' : 'Volver al juego'} →</strong>
    </a>
  )
}
