import { useSyncExternalStore } from 'react'

export function createLibrary(storage) {
  const fallback = new Map()
  const listeners = new Set()
  const favoriteKey = id => `brucatgames:favorite:${id}`
  const recentKey = 'brucatgames:last-game'

  function read(key) {
    if (fallback.has(key)) return fallback.get(key)
    try {
      return storage?.getItem(key)
    } catch {
      return null
    }
  }

  function write(key, value) {
    try {
      storage.setItem(key, value)
      fallback.delete(key)
    } catch {
      fallback.set(key, value)
    }
    for (const notify of listeners) notify()
  }

  return {
    subscribe(notify) {
      listeners.add(notify)
      window.addEventListener('storage', notify)
      return () => {
        listeners.delete(notify)
        window.removeEventListener('storage', notify)
      }
    },
    isFavorite: id => read(favoriteKey(id)) === '1',
    toggle(id) {
      const key = favoriteKey(id)
      write(key, read(key) === '1' ? '0' : '1')
    },
    lastGame: () => read(recentKey),
    visit: id => write(recentKey, id),
    temporary: () => fallback.size > 0,
  }
}

function browserStorage() {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export const library = createLibrary(browserStorage())

export function useFavorites(games) {
  const snapshot = useSyncExternalStore(library.subscribe, () =>
    games.filter(game => library.isFavorite(game.id)).map(game => game.id).join(',')
  )
  return new Set(snapshot ? snapshot.split(',') : [])
}
