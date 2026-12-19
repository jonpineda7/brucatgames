const base = import.meta.env.BASE_URL

export function GameCard({ game }) {
  return (
    <a className="home-featured-game" href={game.href} aria-labelledby={`play-${game.id} title-${game.id}`} aria-describedby={`description-${game.id}`}>
      <div className="home-featured-art">
        <img src={`${base}images/game-covers/${game.image}`} alt="" width="512" height="512" loading="lazy" decoding="async" />
      </div>
      <div className="home-featured-copy">
        <h3 id={`title-${game.id}`}>{game.title}</h3>
        <p id={`description-${game.id}`}>{game.text}</p>
        <span id={`play-${game.id}`}>Jugar ahora <span aria-hidden="true">↗</span></span>
      </div>
    </a>
  )
}
