/** The saved-prompt collection: validation, persistence, filtering, and writes. */
import { describe, expect, it, vi } from 'vitest'
import {
  browserStorage,
  createFavoritesController,
  favoriteTitle,
  filterFavorites,
  loadFavorites,
  MAX_PROMPT_LENGTH,
  MAX_TITLE_LENGTH,
  saveFavorites,
  STORAGE_KEY,
} from '../src/client/favorites.ts'
import type { FavoriteDraft, FavoritesStorage } from '../src/client/favorites.ts'
import { document, favorite, memoryStorage } from './fixtures.client.ts'

const DRAFT: FavoriteDraft = { title: 'Refactor', text: 'Refactor this module.' }

describe('loadFavorites', () => {
  it('starts empty without a storage face', () => {
    expect(loadFavorites(undefined)).toEqual([])
  })

  it('starts empty when storage refuses the read', () => {
    const denied: FavoritesStorage = {
      getItem: () => { throw new Error('denied') },
      setItem: () => {},
    }
    expect(loadFavorites(denied)).toEqual([])
  })

  it('starts empty when nothing was stored', () => {
    expect(loadFavorites(memoryStorage().storage)).toEqual([])
  })

  it('starts empty for malformed JSON', () => {
    expect(loadFavorites(memoryStorage('{').storage)).toEqual([])
  })

  it('ignores a document this version does not own', () => {
    expect(loadFavorites(memoryStorage(document([favorite()], 2)).storage)).toEqual([])
    expect(loadFavorites(memoryStorage('[]').storage)).toEqual([])
    expect(loadFavorites(memoryStorage(JSON.stringify({ version: 1, items: {} })).storage)).toEqual([])
  })

  it('drops records without the fields a favorite needs', () => {
    const stored = document([
      null,
      42,
      [],
      { id: '', text: 'text', createdAt: 1, updatedAt: 1 },
      { id: 'f-1', createdAt: 1, updatedAt: 1 },
      { id: 'f-1', text: '   ', createdAt: 1, updatedAt: 1 },
      { id: 'f-1', text: 'text', createdAt: '1', updatedAt: 1 },
      { id: 'f-1', text: 'text', createdAt: 1, updatedAt: Number.NaN },
      { id: 'f-1', text: 'text', createdAt: 1, updatedAt: 1, title: 7 },
    ])
    expect(loadFavorites(memoryStorage(stored).storage)).toEqual([
      { id: 'f-1', title: '', text: 'text', createdAt: 1, updatedAt: 1 },
    ])
  })

  it('keeps stored order and one record per id', () => {
    const stored = document([
      favorite({ id: 'f-2', title: 'Second' }),
      favorite({ id: 'f-1', title: 'First' }),
      favorite({ id: 'f-2', title: 'Duplicate' }),
    ])
    expect(loadFavorites(memoryStorage(stored).storage).map(item => item.title)).toEqual(['Second', 'First'])
  })

  it('bounds a stored title and prompt', () => {
    const stored = document([
      favorite({ title: 't'.repeat(MAX_TITLE_LENGTH + 10), text: 'x'.repeat(MAX_PROMPT_LENGTH + 10) }),
    ])
    const [loaded] = loadFavorites(memoryStorage(stored).storage)
    expect(loaded?.title).toHaveLength(MAX_TITLE_LENGTH)
    expect(loaded?.title.endsWith('…')).toBe(true)
    expect(loaded?.text).toHaveLength(MAX_PROMPT_LENGTH)
  })
})

describe('saveFavorites', () => {
  it('writes the versioned document', () => {
    const memory = memoryStorage()
    const items = [favorite()]
    saveFavorites(items, memory.storage)
    expect(memory.stored()).toEqual({ version: 1, items })
    expect(memory.entries.get(STORAGE_KEY)).toBe(JSON.stringify({ version: 1, items }))
  })

  it('does nothing without a storage face', () => {
    expect(() => { saveFavorites([favorite()], undefined) }).not.toThrow()
  })

  it('keeps the collection usable when storage refuses the write', () => {
    const denied: FavoritesStorage = {
      getItem: () => null,
      setItem: () => { throw new Error('quota') },
    }
    expect(() => { saveFavorites([favorite()], denied) }).not.toThrow()
  })
})

describe('favoriteTitle', () => {
  it('uses the given title, trimmed', () => {
    expect(favoriteTitle({ title: '  Refactor  ', text: 'Body' })).toBe('Refactor')
  })

  it('falls back to the prompt first line', () => {
    expect(favoriteTitle({ title: '   ', text: '  First line\r\nSecond line  ' })).toBe('First line')
  })

  it('ellipsizes a title past the budget', () => {
    const title = favoriteTitle({ title: 't'.repeat(MAX_TITLE_LENGTH + 1), text: 'Body' })
    expect(title).toHaveLength(MAX_TITLE_LENGTH)
    expect(title.endsWith('…')).toBe(true)
  })
})

describe('filterFavorites', () => {
  const items = [
    favorite({ id: 'f-1', title: 'Refactor', text: 'Split the module.' }),
    favorite({ id: 'f-2', title: 'Review', text: 'Read the diff carefully.' }),
  ]

  it('returns the collection untouched for a blank query', () => {
    expect(filterFavorites(items, '   ')).toBe(items)
  })

  it('matches the title without case sensitivity', () => {
    expect(filterFavorites(items, 'REFACTOR').map(item => item.id)).toEqual(['f-1'])
  })

  it('matches the prompt text', () => {
    expect(filterFavorites(items, 'diff').map(item => item.id)).toEqual(['f-2'])
  })

  it('matches nothing when no record contains the query', () => {
    expect(filterFavorites(items, 'deploy')).toEqual([])
  })
})

describe('createFavoritesController', () => {
  const clock = (): number => 1_000

  it('seeds from storage', () => {
    const { storage } = memoryStorage(document([favorite({ title: 'Saved' })]))
    const controller = createFavoritesController(storage, clock)
    expect(controller.state.getSnapshot().items.map(item => item.title)).toEqual(['Saved'])
  })

  it('starts empty without a storage face and without arguments in a runtime that has none', () => {
    expect(createFavoritesController(undefined, clock).state.getSnapshot().items).toEqual([])
    expect(createFavoritesController().state.getSnapshot().items).toEqual([])
  })

  it('adds a trimmed favorite at the head and persists it', () => {
    const memory = memoryStorage()
    const controller = createFavoritesController(memory.storage, clock)
    const created = controller.add({ title: 'First', text: '  One  ' })
    controller.add({ title: 'Second', text: 'Two' })
    expect(created.title).toBe('First')
    expect(created.text).toBe('One')
    expect(created.createdAt).toBe(1_000)
    expect(created.updatedAt).toBe(1_000)
    expect(created.id).not.toBe('')
    expect(controller.state.getSnapshot().items.map(item => item.title)).toEqual(['Second', 'First'])
    expect(memory.stored()).toEqual({ version: 1, items: controller.state.getSnapshot().items })
  })

  it('replaces one favorite, keeping its creation time', () => {
    const memory = memoryStorage(document([favorite({ id: 'f-1', createdAt: 5, updatedAt: 5 })]))
    const controller = createFavoritesController(memory.storage, clock)
    controller.update('f-1', DRAFT)
    const [stored] = controller.state.getSnapshot().items
    expect(stored).toEqual({ id: 'f-1', title: 'Refactor', text: 'Refactor this module.', createdAt: 5, updatedAt: 1_000 })
    expect(memory.stored()).toEqual({ version: 1, items: [stored] })
  })

  it('leaves the collection unchanged for an unknown id', () => {
    const controller = createFavoritesController(memoryStorage(document([favorite({ id: 'f-1' })])).storage, clock)
    controller.update('missing', DRAFT)
    controller.remove('missing')
    expect(controller.state.getSnapshot().items).toEqual([favorite({ id: 'f-1' })])
  })

  it('removes one favorite and persists the rest', () => {
    const memory = memoryStorage(document([favorite({ id: 'f-1' }), favorite({ id: 'f-2' })]))
    const controller = createFavoritesController(memory.storage, clock)
    controller.remove('f-1')
    expect(controller.state.getSnapshot().items.map(item => item.id)).toEqual(['f-2'])
    expect(memory.stored()).toEqual({ version: 1, items: controller.state.getSnapshot().items })
  })

  it('notifies subscribers on each write', () => {
    const controller = createFavoritesController(memoryStorage().storage, clock)
    const listener = vi.fn()
    controller.state.subscribe(listener)
    controller.add(DRAFT)
    expect(listener).toHaveBeenCalled()
  })
})

describe('browserStorage', () => {
  it('is absent in a runtime without localStorage', () => {
    expect(browserStorage()).toBeUndefined()
  })
})
