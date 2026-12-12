/**
 * The saved-prompt collection: one record's fields, the browser-local document
 * that holds the collection, validation of that document, and the reactive
 * snapshot the page draws.
 *
 * Storage is this module's only durable boundary. Every read accepts unknown
 * JSON because the document outlives the code that wrote it; a record that does
 * not match is dropped rather than repaired.
 */
import { createSnapshotStore } from '@deepseek-ai/dsh-client-store'
import type { SnapshotStore } from '@deepseek-ai/dsh-client-store'

/** Storage identity of the collection; the version number belongs to the key. */
export const STORAGE_KEY = 'dsh.prompt-favorites.v1'

/** Longest title kept, in UTF-16 units. */
export const MAX_TITLE_LENGTH = 120

/** Longest prompt accepted, in UTF-16 units. */
export const MAX_PROMPT_LENGTH = 20000

/** One saved prompt. */
export interface FavoritePrompt {
  /** Stable identity used by the page's edit and delete actions. */
  readonly id: string
  /** The reader's title, or the prompt's first line when none was given. */
  readonly title: string
  /** The prompt text, filled into the composer verbatim. */
  readonly text: string
  /** Creation time, in epoch milliseconds. */
  readonly createdAt: number
  /** Last edit time, in epoch milliseconds. */
  readonly updatedAt: number
}

/** What the page draws: the collection, newest first. */
export interface FavoritesState {
  readonly items: readonly FavoritePrompt[]
}

/** The text a new or edited favorite is saved from. */
export interface FavoriteDraft {
  readonly title: string
  readonly text: string
}

/** The browser storage face this module needs; a spec supplies its own. */
export type FavoritesStorage = Pick<Storage, 'getItem' | 'setItem'>

/**
 * Resolve the page's own storage.
 * @returns localStorage, or undefined where the runtime has none or denies it.
 */
export function browserStorage(): FavoritesStorage | undefined {
  try {
    return typeof localStorage === 'undefined' ? undefined : localStorage
  } catch {
    // An accessor throws when the origin is denied storage; the page then keeps the collection in memory.
    return undefined
  }
}

/**
 * Keep a value within a length budget, ellipsizing the overflow.
 * @param value - text to bound.
 * @param limit - maximum length in UTF-16 units.
 * @returns the value itself, or its prefix and an ellipsis.
 */
function clip(value: string, limit: number): string {
  return value.length <= limit ? value : `${value.slice(0, limit - 1)}…`
}

/**
 * The title a draft is stored under: its own title, else the prompt's first line.
 * @param draft - the text being saved.
 * @returns a non-empty title within the length budget.
 */
export function favoriteTitle(draft: FavoriteDraft): string {
  const given = draft.title.trim()
  if (given !== '') return clip(given, MAX_TITLE_LENGTH)
  const firstLine = draft.text.trim().replace(/\r?\n[\s\S]*$/u, '').trim()
  return clip(firstLine, MAX_TITLE_LENGTH)
}

/** Whether a value is a plain object this module may read fields from. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Read one stored record.
 * @param value - one entry of the stored document.
 * @returns the record, or undefined when a required field is missing or invalid.
 */
function readRecord(value: unknown): FavoritePrompt | undefined {
  if (!isRecord(value)) return undefined
  const { id, title, text, createdAt, updatedAt } = value
  if (typeof id !== 'string' || id === '') return undefined
  if (typeof text !== 'string' || text.trim() === '') return undefined
  if (typeof createdAt !== 'number' || !Number.isFinite(createdAt)) return undefined
  if (typeof updatedAt !== 'number' || !Number.isFinite(updatedAt)) return undefined
  return {
    id,
    title: typeof title === 'string' ? clip(title, MAX_TITLE_LENGTH) : '',
    text: text.slice(0, MAX_PROMPT_LENGTH),
    createdAt,
    updatedAt,
  }
}

/**
 * Read the stored collection.
 * @param storage - the storage face, or undefined when the runtime has none.
 * @returns valid records in stored order, or an empty list.
 */
export function loadFavorites(storage: FavoritesStorage | undefined): FavoritePrompt[] {
  if (storage === undefined) return []
  let raw: string | null
  try {
    raw = storage.getItem(STORAGE_KEY)
  } catch {
    // Reading throws when the origin is denied storage; the page then starts empty.
    return []
  }
  if (raw === null) return []
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    // Malformed JSON can only come from outside this module; it is discarded, not repaired.
    return []
  }
  if (!isRecord(parsed) || parsed.version !== 1 || !Array.isArray(parsed.items)) return []
  const items: FavoritePrompt[] = []
  const seen = new Set<string>()
  for (const entry of parsed.items) {
    const favorite = readRecord(entry)
    if (favorite === undefined || seen.has(favorite.id)) continue
    seen.add(favorite.id)
    items.push(favorite)
  }
  return items
}

/**
 * Write the collection back.
 * @param items - the collection to store.
 * @param storage - the storage face, or undefined when the runtime has none.
 */
export function saveFavorites(items: readonly FavoritePrompt[], storage: FavoritesStorage | undefined): void {
  if (storage === undefined) return
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, items }))
  } catch {
    // A full or denied store leaves the in-memory collection usable; the next write retries.
  }
}

/**
 * Filter the collection by a search query, matching title or text.
 * @param items - the collection to search.
 * @param query - typed search text; blank matches everything.
 * @returns the matching records in collection order.
 */
export function filterFavorites(items: readonly FavoritePrompt[], query: string): readonly FavoritePrompt[] {
  const needle = query.trim().toLowerCase()
  if (needle === '') return items
  return items.filter(item => item.title.toLowerCase().includes(needle) || item.text.toLowerCase().includes(needle))
}

/** The page's write set over the collection. */
export interface FavoritesController {
  /** The collection as the page reads it. */
  readonly state: SnapshotStore<FavoritesState>
  /**
   * Save one new favorite at the head of the collection.
   * @param draft - title and text to store.
   * @returns the stored record.
   */
  add(draft: FavoriteDraft): FavoritePrompt
  /**
   * Replace one favorite's title and text.
   * @param id - the record to replace; an unknown id changes nothing.
   * @param draft - title and text to store.
   */
  update(id: string, draft: FavoriteDraft): void
  /**
   * Drop one favorite.
   * @param id - the record to drop; an unknown id changes nothing.
   */
  remove(id: string): void
}

/**
 * Build the collection, loading it from storage.
 * @param storage - the storage face; defaults to the page's localStorage.
 * @param now - clock used for record timestamps; defaults to Date.now.
 * @returns the controller whose snapshot the page subscribes to.
 */
export function createFavoritesController(
  storage: FavoritesStorage | undefined = browserStorage(),
  now: () => number = Date.now,
): FavoritesController {
  const state = createSnapshotStore<FavoritesState>({ items: loadFavorites(storage) })
  const persist = (items: readonly FavoritePrompt[]): void => {
    state.set({ items })
    saveFavorites(items, storage)
  }
  return {
    state,
    add(draft) {
      const time = now()
      const favorite: FavoritePrompt = {
        id: globalThis.crypto.randomUUID(),
        title: favoriteTitle(draft),
        text: draft.text.trim(),
        createdAt: time,
        updatedAt: time,
      }
      persist([favorite, ...state.getSnapshot().items])
      return favorite
    },
    update(id, draft) {
      const time = now()
      persist(state.getSnapshot().items.map(item => item.id === id
        ? { ...item, title: favoriteTitle(draft), text: draft.text.trim(), updatedAt: time }
        : item))
    },
    remove(id) {
      persist(state.getSnapshot().items.filter(item => item.id !== id))
    },
  }
}
