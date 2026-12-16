// @vitest-environment jsdom
/**
 * The plugin's registrations, and their removal when the plugin goes.
 *
 * The tab registry, slot registry, locale registry, and Session roster are
 * recorders: what matters here is what was handed to them — the tab type, the
 * More menu row, the page body under the type's id, the collection and composer
 * bridge the body receives — and that every registration is gone after dispose,
 * which is what makes a reload safe.
 */
import { describe, expect, it, vi } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import type { SidebarRightTabDefinition } from '@deepseek-ai/dsh-client-ui-sidebar-right/client'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import { PROMPT_FAVORITES_ID, PROMPT_FAVORITES_KIND } from '../src/client/definition.tsx'
import { apply, inject } from '../src/client/index.ts'
import { MoreMenuRow } from '../src/client/MoreMenuRow.tsx'
import type { PromptFavoritesInjected } from '../src/client/PromptFavoritesBody.tsx'
import { PromptFavoritesBody } from '../src/client/PromptFavoritesBody.tsx'

interface Recorded {
  name: string
  key?: string
  id?: string
  locale: string
  inject: (() => unknown) | undefined
  component: unknown
}

const SESSION = 'favorites-session' as SessionId

async function boot() {
  localStorage.clear()
  const ctx = new Context()
  const definitions: SidebarRightTabDefinition[] = []
  const tabs = {
    register: vi.fn((definition: SidebarRightTabDefinition) => {
      definitions.push(definition)
      return () => { definitions.splice(definitions.indexOf(definition), 1) }
    }),
    get: (kind: string) => definitions.find(definition => definition.kind === kind),
  }
  const registered: Recorded[] = []
  const slots = {
    inject: vi.fn((_name: string, register: () => () => void) => register()),
    register: vi.fn((options: Omit<Recorded, 'component'>, component: unknown) => {
      const entry: Recorded = { ...options, component }
      registered.push(entry)
      return () => { registered.splice(registered.indexOf(entry), 1) }
    }),
  }
  const dictionaries = new Map<string, unknown>()
  const locale = {
    bind: vi.fn(() => (key: string) => key),
    register: vi.fn((ns: string, dicts: unknown) => {
      dictionaries.set(ns, dicts)
      return () => { dictionaries.delete(ns) }
    }),
  }
  const setDraft = vi.fn((_text: string) => {})
  const focus = vi.fn()
  const input = { state: { getSnapshot: () => ({ draft: 'Existing draft' }) }, setDraft, focus }
  const scope = { get: (name: string) => name === 'conversation' ? { input: { for: () => input } } : undefined }
  const sessions = { scope: vi.fn(() => scope) }
  const openTab = vi.fn()
  ctx.provide('sidebarRight', { openTab } as never)
  ctx.provide('sidebarRightTabs', tabs as never)
  ctx.provide('slots', slots as never)
  ctx.provide('locale', locale as never)
  ctx.provide('sessions', sessions as never)
  const fiber = ctx.plugin({ inject: [...inject], apply })
  await fiber.await()
  return { tabs, definitions, registered, dictionaries, sessions, setDraft, focus, fiber, slots, openTab }
}

describe('prompt favorites plugin', () => {
  it('registers the type, the More menu row, the page body, and the stylesheet', async () => {
    const h = await boot()
    try {
      const definition = h.tabs.get(PROMPT_FAVORITES_KIND)
      expect(definition?.id).toBe(PROMPT_FAVORITES_ID)
      expect(definition?.priority).toBeUndefined()
      expect(definition?.guide).toBeUndefined()
      expect(h.dictionaries.size).toBe(1)
      expect(h.dictionaries.get('promptFavorites')).toMatchObject({ zh: expect.any(Object), en: expect.any(Object) })
      expect(h.slots.inject).toHaveBeenCalledWith('sidebar.right.pane.tab', expect.any(Function))
      expect(h.slots.inject).toHaveBeenCalledWith('sidebar.right.tab.guide.actions', expect.any(Function))
      expect(h.slots.inject).toHaveBeenCalledWith('conversation.session.header.views.actions', expect.any(Function))
      const page = h.registered.find(entry => entry.name === 'sidebar.right.pane.tab')
      expect(page?.key).toBe(PROMPT_FAVORITES_ID)
      expect(page?.locale).toBe('promptFavorites')
      expect(page?.component).toBe(PromptFavoritesBody)
      const rows = h.registered.filter(entry => entry.component === MoreMenuRow)
      expect(rows).toHaveLength(2)
      for (const row of rows) {
        expect(row.id).toBe(PROMPT_FAVORITES_ID)
        expect(row.locale).toBe('promptFavorites')
      }
      expect(document.getElementById('dsh-plugin-prompt-favorites-styles')).not.toBeNull()
    } finally { await h.fiber.dispose() }
  })

  it('opens the page from either More menu row', async () => {
    const h = await boot()
    try {
      const rows = h.registered.filter(entry => entry.component === MoreMenuRow)
      expect(rows).toHaveLength(2)
      for (const row of rows) {
        ;(row.inject!() as { openFavorites: () => void }).openFavorites()
      }
      expect(h.openTab).toHaveBeenCalledTimes(2)
      expect(h.openTab).toHaveBeenCalledWith(PROMPT_FAVORITES_KIND)
    } finally { await h.fiber.dispose() }
  })

  it('serves one collection and one composer bridge to the page', async () => {
    const h = await boot()
    try {
      const page = h.registered.find(entry => entry.name === 'sidebar.right.pane.tab')!
      const face = page.inject!() as PromptFavoritesInjected
      expect(face.hooks.favorites.getSnapshot().items).toEqual([])
      face.addFavorite({ title: '', text: 'First line\nsecond' })
      expect(face.hooks.favorites.getSnapshot().items.map(item => item.title)).toEqual(['First line'])
      const [item] = face.hooks.favorites.getSnapshot().items
      face.updateFavorite(item!.id, { title: 'Renamed', text: 'Body' })
      expect(face.hooks.favorites.getSnapshot().items.map(entry => entry.title)).toEqual(['Renamed'])
      face.fillDraft(SESSION, 'Saved prompt')
      expect(h.sessions.scope).toHaveBeenCalledWith(SESSION)
      expect(h.setDraft).toHaveBeenCalledWith('Existing draft\n\nSaved prompt')
      expect(h.focus).toHaveBeenCalledTimes(1)
      face.removeFavorite(item!.id)
      expect(face.hooks.favorites.getSnapshot().items).toEqual([])
    } finally { await h.fiber.dispose() }
  })

  it('reports a Session that cannot take the text', async () => {
    const h = await boot()
    try {
      h.sessions.scope.mockReturnValue(undefined)
      const page = h.registered.find(entry => entry.name === 'sidebar.right.pane.tab')!
      expect((page.inject!() as PromptFavoritesInjected).fillDraft(SESSION, 'Text')).toBe(false)
    } finally { await h.fiber.dispose() }
  })

  it('takes every registration back when the plugin is disposed', async () => {
    const h = await boot()
    expect(h.tabs.get(PROMPT_FAVORITES_KIND)).toBeDefined()
    await h.fiber.dispose()
    expect(h.tabs.get(PROMPT_FAVORITES_KIND)).toBeUndefined()
    expect(h.registered).toEqual([])
    expect(h.dictionaries.size).toBe(0)
    expect(document.getElementById('dsh-plugin-prompt-favorites-styles')).toBeNull()
  })
})
