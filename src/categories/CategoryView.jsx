import { FavoriteCard, FavoriteFilter } from '../home/Library.jsx'
import { useFavorites } from '../home/library.js'
import { availableGames } from '../catalog/catalog.js'
import { learningGroups, recommendations } from '../catalog/learning.js'
import './CategoryView.css'

const base = import.meta.env.BASE_URL

function CategoryTile({ game, tip }) {
  return (
    <a className={`kids-card kids-${game.color}`} href={game.href}
      aria-labelledby={`play-${game.id} name-${game.id}`} aria-describedby={`info-${game.id}`}>
      <div className="kids-art">
        <img src={`${base}images/game-covers/${game.image}`} alt="" width="512" height="512" loading="lazy" />
      </div>
      <div className="kids-copy">
        <span className="kids-skill">{game.skill}</span>
        <h2 id={`name-${game.id}`}>{game.title}</h2>
        <p id={`info-${game.id}`}>{tip || game.text}</p>
        <div className="kids-action">
          {!tip && game.age && <span>{game.age}</span>}
          <strong id={`play-${game.id}`}>Jugar <span aria-hidden="true">→</span></strong>
        </div>
      </div>
    </a>
  )
}

export default function CategoryView({ categoryId, selection, onSelect }) {
  const games = availableGames(categoryId)
  const favorites = useFavorites(games)
  const onlyFavorites = !!selection?.favorites
  const { group, skill } = selection ?? {}
  const activities = group ? recommendations(group, games) : []
  const skills = [...new Set(activities.flatMap(item => item.skills))]
  const catalog = games.filter(game => !onlyFavorites || favorites.has(game.id))
  const entries = group ? recommendations(group, games, skill) : catalog.map(game => ({ game }))

  return (
    <section className="kids" aria-labelledby="kids-heading">
      <header className="kids-intro">
        <div>
          <h1 id="kids-heading">Juegos <span className="gradient-text">infantiles</span></h1>
          <p>Elige una aventura o busca actividades por edad.</p>
        </div>
        <img src={`${base}images/categories/gorilla-playing.png`} alt="" width="1109" height="1419" />
      </header>
      <div className="kids-modes" role="group" aria-label="Explorar juegos">
        <button aria-pressed={!group && !onlyFavorites} onClick={() => onSelect(null)}>Todos los juegos</button>
        <button aria-pressed={!!group} onClick={() => onSelect(group ? selection : { group: learningGroups[0] })}>Aprende con BruCat</button>
      </div>
      <FavoriteFilter active={onlyFavorites} count={favorites.size}
        onChange={active => onSelect(active ? { favorites: true } : null)} />
      {group && (
        <fieldset className="kids-ages">
          <legend>Elige una edad orientativa</legend>
          <div>
            {learningGroups.map(option => (
              <button key={option.age} aria-pressed={group === option} onClick={() => onSelect({ group: option })}>
                <img src={`${base}images/categories/${option.image}`} alt="" width="112" height="112" />
                <span><strong>{option.age} años</strong>{option.name}</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {skills.length > 1 && (
        <fieldset className="kids-skills">
          <legend>¿Qué quieres practicar?</legend>
          <div>
            <button aria-pressed={!skill} onClick={() => onSelect({ group })}>Todo</button>
            {skills.map(label => (
              <button key={label} aria-pressed={skill === label} onClick={() => onSelect({ group, skill: label })}>
                {label}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <p className="kids-count" role="status">
        {entries.length === 1 ? '1 juego' : `${entries.length} juegos`}
        {group ? ` para ${group.age} años` : ' disponibles'}
        {skill && ` · ${skill}`}
      </p>
      <div className="kids-grid">
        {entries.map(({ game, tip }) => (
          <FavoriteCard key={game.id} game={game} selected={favorites.has(game.id)}>
            <CategoryTile game={game} tip={tip} />
          </FavoriteCard>
        ))}
      </div>
    </section>
  )
}
