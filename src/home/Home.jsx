import { ContinuePlaying, FavoriteCard, FavoriteFilter } from './Library.jsx'
import { useFavorites } from './library.js'
import { useRef, useState } from 'react'
import { allAvailableGames, featuredGames } from '../catalog/catalog.js'
import { GameCard } from './CatalogCards.jsx'
import { revealSection } from './navigation.js'
import './Home.css'

const base = import.meta.env.BASE_URL

export default function Home() {
  const gamesTitle = useRef(null)
  const games = allAvailableGames()
  const featured = featuredGames()
  const orderedGames = [...featured, ...games.filter(game => !featured.includes(game))]
  const [onlyFavorites, setOnlyFavorites] = useState(false)
  const favorites = useFavorites(games)
  const visibleGames = orderedGames.filter(game => !onlyFavorites || favorites.has(game.id))
  const memory = games.find(game => game.id === 'memory')

  return (
    <div className="discovery-home">
      <section className="platform-hero home-brand-hero" aria-labelledby="home-title">
        <div className="hero-copy">
          <span className="eyebrow">Juegos infantiles en línea</span>
          <h1 id="home-title">Juega, aprende<br /><span className="gradient-text">y descubre.</span></h1>
          <p>Encuentra parejas, resuelve misterios y practica matemáticas en aventuras para jugar en familia.</p>
          <div className="actions">
            <button type="button" className="primary-button" aria-controls="home-games" onClick={() => revealSection(gamesTitle.current)}>
              Explorar juegos <span aria-hidden="true">↓</span>
            </button>
            {memory && <a className="text-link" href={memory.href}>Jugar Memoria <span aria-hidden="true">↗</span></a>}
          </div>
          <div className="hero-notes"><span>Sin registro</span><span>Sin descargas</span><span>En móvil y PC</span></div>
        </div>
        <div className="hero-brand">
          <picture>
            <source type="image/webp" srcSet={`${base}images/brand/brucatgames-hero.webp`} />
            <img src={`${base}images/brand/brucatgames-hero-original.png`} alt="BruCat Games: gorila albino con audífonos y control" width="1536" height="1024" fetchPriority="high" decoding="async" />
          </picture>
        </div>
      </section>
      <ContinuePlaying games={games} />
      <section id="home-games" className="home-games" aria-labelledby="home-games-title">
        <div className="home-section-heading">
          <h2 id="home-games-title" ref={gamesTitle} tabIndex={-1}>Elige tu próxima partida</h2>
          <a className="text-link" href="#/infantil">Ver Infantil <span aria-hidden="true">→</span></a>
        </div>
        <FavoriteFilter active={onlyFavorites} count={favorites.size} onChange={setOnlyFavorites} />
        <div className="home-featured-grid">
          {visibleGames.map(game => (
            <FavoriteCard key={game.id} game={game} selected={favorites.has(game.id)}>
              <GameCard game={game} />
            </FavoriteCard>
          ))}
        </div>
      </section>
    </div>
  )
}
