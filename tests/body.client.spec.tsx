// @vitest-environment jsdom
/** The favorites page: empty state, search, editor, and row actions. */
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { cleanup, fireEvent, render, waitFor, within } from '@testing-library/react'
import { useSyncExternalStore } from 'react'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import { makeTranslate } from './translate.ts'
import { browserStorage, createFavoritesController } from '../src/client/favorites.ts'
import type { FavoriteDraft } from '../src/client/favorites.ts'
import { zh } from '../src/client/locales.ts'
import { PromptFavoritesBody } from '../src/client/PromptFavoritesBody.tsx'
import type { PromptFavoritesBodyProps } from '../src/client/PromptFavoritesBody.tsx'
import { document, favorite, memoryStorage } from './fixtures.client.ts'

afterEach(() => { cleanup() })

const SESSION = 's-1' as SessionId
const t = makeTranslate(zh)

/** Bind one selector hook over a bare snapshot source, as the renderer does. */
function selectorHook<T>(source: { subscribe(listener: () => void): () => void; getSnapshot(): T }) {
  return function useSelector<S>(selector: (state: T) => S): S {
    return selector(useSyncExternalStore(source.subscribe, source.getSnapshot))
  }
}

/** Mount the page over a real collection, with a scripted fill result. */
function mount(
  items: unknown[] = [],
  fill: (sessionId: SessionId, text: string) => boolean = () => true,
) {
  const controller = createFavoritesController(memoryStorage(document(items)).storage)
  const added: FavoriteDraft[] = []
  const fillDraft = vi.fn(fill)
  const props: PromptFavoritesBodyProps = {
    sessionId: SESSION,
    useFavorites: selectorHook(controller.state),
    addFavorite: (draft) => { added.push(draft); controller.add(draft) },
    updateFavorite: (id, draft) => { controller.update(id, draft) },
    removeFavorite: (id) => { controller.remove(id) },
    fillDraft,
    t,
  }
  const view = render(<PromptFavoritesBody {...props} />)
  const rows = (): HTMLElement[] => [...view.container.querySelectorAll<HTMLElement>('[data-favorite-id]')]
  return { view, rows, added, fillDraft, controller }
}

const SEED = [
  favorite({ id: 'f-1', title: 'Refactor', text: 'Split the module.' }),
  favorite({ id: 'f-2', title: 'Review', text: 'Read the diff carefully.' }),
]

/** The page's search field. */
function searchField(container: HTMLElement): HTMLInputElement {
  return container.querySelector<HTMLInputElement>('[data-favorites-search]')!
}

describe('PromptFavoritesBody', () => {
  it('starts with an empty state and the collection count', () => {
    const { view, rows } = mount()
    expect(rows()).toHaveLength(0)
    expect(view.getByText(zh['empty.title'])).toBeTruthy()
    expect(view.getByText(zh['empty.hint'])).toBeTruthy()
    expect(view.container.querySelector('[data-favorites-empty]')?.getAttribute('data-favorites-empty')).toBe('none')
    expect(view.getByText(zh.count.replace('{count}', '0'))).toBeTruthy()
  })

  it('lists the saved prompts in order with their text', () => {
    const { view, rows } = mount(SEED)
    expect(rows().map(row => row.getAttribute('data-favorite-id'))).toEqual(['f-1', 'f-2'])
    expect(rows().map(row => row.querySelector('[data-favorite-title]')?.textContent)).toEqual(['Refactor', 'Review'])
    expect(rows()[1]?.querySelector('[data-favorite-text]')?.textContent).toBe('Read the diff carefully.')
    expect(view.getByText(zh.count.replace('{count}', '2'))).toBeTruthy()
  })

  it('filters by title or text without case sensitivity, and says when nothing matches', () => {
    const { view, rows } = mount(SEED)
    fireEvent.change(searchField(view.container), { target: { value: 'DIFF' } })
    expect(rows().map(row => row.getAttribute('data-favorite-id'))).toEqual(['f-2'])
    fireEvent.change(searchField(view.container), { target: { value: 'deploy' } })
    expect(rows()).toHaveLength(0)
    expect(view.getByText(zh['search.empty'])).toBeTruthy()
    expect(view.container.querySelector('[data-favorites-empty]')?.getAttribute('data-favorites-empty')).toBe('search')
    fireEvent.change(searchField(view.container), { target: { value: '' } })
    expect(rows()).toHaveLength(2)
  })

  it('saves a new prompt under its first line and closes the editor', () => {
    const { view, rows, added } = mount()
    fireEvent.click(view.getByRole('button', { name: zh.new }))
    expect(view.getByText(zh['editor.create'])).toBeTruthy()
    const save = view.getByRole('button', { name: zh['editor.save'] })
    expect(save.hasAttribute('disabled')).toBe(true)
    fireEvent.change(view.container.querySelector('[data-favorites-text]')!, { target: { value: 'Headline\nbody' } })
    expect(save.hasAttribute('disabled')).toBe(false)
    fireEvent.click(save)
    expect(added).toEqual([{ title: '', text: 'Headline\nbody' }])
    expect(view.container.querySelector('[data-favorites-editor]')).toBeNull()
    expect(rows()).toHaveLength(1)
    expect(rows()[0]?.querySelector('[data-favorite-title]')?.textContent).toBe('Headline')
  })

  it('prefills the editor with a saved prompt and renames it', () => {
    const { view, rows } = mount(SEED)
    fireEvent.click(within(rows()[0]!).getByRole('button', { name: zh.edit }))
    expect(view.getByText(zh['editor.edit'])).toBeTruthy()
    const title = view.container.querySelector<HTMLInputElement>('[data-favorites-title]')!
    expect(title.value).toBe('Refactor')
    expect(view.container.querySelector<HTMLTextAreaElement>('[data-favorites-text]')?.value).toBe('Split the module.')
    fireEvent.change(title, { target: { value: 'Renamed' } })
    fireEvent.click(view.getByRole('button', { name: zh['editor.save'] }))
    expect(rows()[0]?.querySelector('[data-favorite-title]')?.textContent).toBe('Renamed')
    expect(view.container.querySelector('[data-favorites-editor]')).toBeNull()
  })

  it('closes the editor on Escape and on cancel without saving', () => {
    const { view, added } = mount()
    fireEvent.click(view.getByRole('button', { name: zh.new }))
    const editor = view.container.querySelector('[data-favorites-editor]')!
    fireEvent.keyDown(editor, { key: 'a' })
    expect(view.container.querySelector('[data-favorites-editor]')).not.toBeNull()
    fireEvent.keyDown(editor, { key: 'Escape' })
    expect(view.container.querySelector('[data-favorites-editor]')).toBeNull()
    fireEvent.click(view.getByRole('button', { name: zh.new }))
    fireEvent.click(view.getByRole('button', { name: zh['editor.cancel'] }))
    expect(view.container.querySelector('[data-favorites-editor]')).toBeNull()
    expect(added).toHaveLength(0)
  })

  it('keeps the editor open when a blank prompt submits', () => {
    const { view, added } = mount()
    fireEvent.click(view.getByRole('button', { name: zh.new }))
    fireEvent.submit(view.container.querySelector('[data-favorites-editor]')!)
    expect(added).toHaveLength(0)
    expect(view.container.querySelector('[data-favorites-editor]')).not.toBeNull()
  })

  it('deletes only after the row confirms, and keeps the row when it does not', () => {
    const { view, rows } = mount(SEED)
    const row = rows()[0]!
    fireEvent.click(within(row).getByRole('button', { name: zh.delete }))
    fireEvent.click(within(row).getByRole('button', { name: zh['delete.cancel'] }))
    expect(within(row).queryByRole('button', { name: zh['delete.confirm'] })).toBeNull()
    expect(rows()).toHaveLength(2)
    fireEvent.click(within(row).getByRole('button', { name: zh.delete }))
    fireEvent.click(within(row).getByRole('button', { name: zh['delete.confirm'] }))
    expect(rows().map(item => item.getAttribute('data-favorite-id'))).toEqual(['f-2'])
    expect(view.getByText(zh.count.replace('{count}', '1'))).toBeTruthy()
  })

  it('fills the Session composer with the saved prompt', () => {
    const { rows, fillDraft } = mount(SEED)
    const row = rows()[1]!
    fireEvent.click(within(row).getByRole('button', { name: zh.fill }))
    expect(fillDraft).toHaveBeenCalledWith(SESSION, 'Read the diff carefully.')
    expect(within(row).queryByRole('status')).toBeNull()
  })

  it('says so when the Session has no composer to fill', () => {
    const { rows } = mount(SEED, () => false)
    const row = rows()[0]!
    fireEvent.click(within(row).getByRole('button', { name: zh.fill }))
    expect(within(row).getByRole('status').textContent).toBe(zh['fill.unavailable'])
  })

  it('copies the saved prompt and confirms it', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
    onTestFinished(() => { Reflect.deleteProperty(navigator, 'clipboard') })
    const { rows } = mount(SEED)
    const row = rows()[0]!
    fireEvent.click(within(row).getByRole('button', { name: zh.copy }))
    await waitFor(() => { expect(within(row).getByRole('button', { name: zh.copied })).toBeTruthy() })
    expect(writeText).toHaveBeenCalledWith('Split the module.')
  })
})

describe('browserStorage in a browser', () => {
  it('reads the page localStorage', () => {
    expect(browserStorage()).toBe(localStorage)
  })

  it('is absent when the origin denies storage', () => {
    const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get: () => { throw new Error('denied') },
    })
    onTestFinished(() => {
      if (original !== undefined) Object.defineProperty(globalThis, 'localStorage', original)
    })
    expect(browserStorage()).toBeUndefined()
  })
})
