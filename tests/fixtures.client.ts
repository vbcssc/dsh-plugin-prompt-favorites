/** Test fixtures for the favorites collection. */
import { STORAGE_KEY } from '../src/client/favorites.ts'
import type { FavoritePrompt, FavoritesStorage } from '../src/client/favorites.ts'

/** A storage face over a Map, plus the text it currently holds. */
export interface MemoryStorage {
  readonly storage: FavoritesStorage
  /** The stored text per key. */
  readonly entries: Map<string, string>
  /** The stored collection document, parsed. */
  readonly stored: () => unknown
}

/**
 * Build a storage face over a Map.
 * @param seed - text to seed the collection key with.
 * @returns the storage face and its contents.
 */
export function memoryStorage(seed?: string): MemoryStorage {
  const entries = new Map<string, string>()
  if (seed !== undefined) entries.set(STORAGE_KEY, seed)
  return {
    entries,
    storage: {
      getItem: key => entries.get(key) ?? null,
      setItem: (key, value) => { entries.set(key, value) },
    },
    stored: () => JSON.parse(entries.get(STORAGE_KEY) ?? 'null'),
  }
}

/**
 * One stored record, with every field overridable.
 * @param overrides - fields the spec changes.
 * @returns the record.
 */
export function favorite(overrides: Partial<FavoritePrompt> = {}): FavoritePrompt {
  return { id: 'f-1', title: 'Title', text: 'Text', createdAt: 1, updatedAt: 1, ...overrides }
}

/**
 * The stored document for a set of records.
 * @param items - records to store.
 * @param version - document version tag.
 * @returns the JSON text.
 */
export function document(items: unknown[], version: unknown = 1): string {
  return JSON.stringify({ version, items })
}
