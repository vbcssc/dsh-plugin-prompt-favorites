/**
 * Browser half: register `prompt-favorites` as a right-Sidebar tab type, its
 * page body, the composer bridge the page fills drafts through, and the page's
 * own stylesheet.
 */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-api-session-controller/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar-right/client'
import type {} from '@deepseek-ai/dsh-client-ui-slots'
import { createComposerBridge } from './composer.ts'
import { PROMPT_FAVORITES_ID, promptFavoritesDefinition } from './definition.tsx'
import { createFavoritesController } from './favorites.ts'
import { de, en, es, fr, ja, NS, pt, ru, zh } from './locales.ts'
import { PromptFavoritesBody } from './PromptFavoritesBody.tsx'
import type { PromptFavoritesInjected } from './PromptFavoritesBody.tsx'
import { injectStyles } from './styles.ts'

export type { FavoriteDraft, FavoritePrompt, FavoritesState } from './favorites.ts'
export type { PromptFavoritesBodyProps, PromptFavoritesInjected } from './PromptFavoritesBody.tsx'

/** Services this plugin reads: the two registries, the dictionaries, and the Session roster. */
export const inject = ['slots', 'locale', 'sidebarRightTabs', 'sessions']

/**
 * Client plugin body.
 * @param ctx - the client root context.
 */
export function apply(ctx: ClientContext): void {
  const t = ctx.locale.bind(NS)
  ctx.effect(() => ctx.locale.register(NS, { zh, en, ja, es, fr, de, ru, pt }), 'prompt-favorites: dictionaries')
  ctx.effect(() => injectStyles(), 'prompt-favorites: stylesheet')
  const favorites = createFavoritesController()
  const fillDraft = createComposerBridge({ scope: sessionId => ctx.sessions.scope(sessionId) })
  ctx.effect(() => ctx.sidebarRightTabs.register(promptFavoritesDefinition(t)), 'prompt-favorites: tab type')
  ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
    name: 'sidebar.right.pane.tab',
    key: PROMPT_FAVORITES_ID,
    locale: NS,
    inject: (): PromptFavoritesInjected => ({
      hooks: { favorites: favorites.state },
      addFavorite: draft => favorites.add(draft),
      updateFavorite: (id, draft) => { favorites.update(id, draft) },
      removeFavorite: id => { favorites.remove(id) },
      fillDraft: (sessionId, text) => fillDraft(sessionId, text),
    }),
  }, PromptFavoritesBody)), 'prompt-favorites: page')
}
