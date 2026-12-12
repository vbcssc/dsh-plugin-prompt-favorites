/** Static tab type and guide declaration of the prompt favorites page. */
import type { TranslateNS } from '@deepseek-ai/dsh-client-locale/client'
import { IconSaveOutlineRegular } from '@deepseek-ai/dsh-client-ui-primitives'
import type { SidebarRightTabDefinition } from '@deepseek-ai/dsh-client-ui-sidebar-right/client'
import type {} from './locales.ts'

/** Prompt favorites tab kind. */
export const PROMPT_FAVORITES_KIND = 'prompt-favorites'

/** The package name: the tab type id, the keyed Slot dispatch key, and the module identity. */
export const PROMPT_FAVORITES_ID = 'dsh-plugin-prompt-favorites'

/**
 * Declare the tab type: its name and the guide card that opens it with no
 * Session address.
 *
 * The band is left at its default, `extension`: this type ships outside the
 * product, so it declares nothing and outranks no viewer it did not replace.
 * @param t - the page's dictionary.
 * @returns the stage-one registration.
 */
export function promptFavoritesDefinition(t: TranslateNS<'promptFavorites'>): SidebarRightTabDefinition {
  return {
    id: PROMPT_FAVORITES_ID,
    kind: PROMPT_FAVORITES_KIND,
    title: () => t('type.label'),
    guide: [{
      id: 'saved',
      order: 40,
      title: () => t('guide.title'),
      description: () => t('guide.description'),
      icon: IconSaveOutlineRegular,
    }],
  }
}
