/**
 * One More-menu row that opens the favorites page. The same row serves the
 * right Sidebar guide's More card and the Conversation View tab row's More
 * menu; the page contributes no guide card of its own, so these rows are its
 * entries.
 */
import { useCallback } from 'react'
import type { ReactNode } from 'react'
import { IconSaveOutlineRegular, MenuItemButton } from '@deepseek-ai/dsh-client-ui-primitives'
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import type {} from './locales.ts'

/** What the row needs beyond the menu's own shares: how to reach the page. */
export interface MoreMenuRowInjected {
  /** Open the favorites page in the right Sidebar. */
  readonly openFavorites: () => void
}

/** The row's composed props: the More menu's owner share, the page's dictionary, and the open callback. */
export type MoreMenuRowProps =
  & PropsRuntime<'sidebar.right.tab.guide.actions'>
  & InjectFace<MoreMenuRowInjected> & PropsLocale<'promptFavorites'>

/**
 * Render the row.
 * @param props - the menu's dismissal callback, the open callback, and the dictionary.
 * @returns the menu row.
 */
export function MoreMenuRow({ onDismiss, openFavorites, t }: MoreMenuRowProps): ReactNode {
  const select = useCallback((): void => { onDismiss(); openFavorites() }, [onDismiss, openFavorites])
  return <MenuItemButton icon={<IconSaveOutlineRegular size={16} />} onSelect={select}>
    {t('type.label')}
  </MenuItemButton>
}

