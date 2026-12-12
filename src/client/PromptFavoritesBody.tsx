/**
 * The `prompt-favorites` page: the reader's saved prompts, searched and filled
 * into the Session composer.
 *
 * The collection is browser-local and shared by every Session, so it arrives
 * through the registration's injected hooks rather than a Session-scoped store.
 */
import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import {
  Button,
  IconEditOutlineRegular,
  IconPlusOutlineRegular,
  IconSearchOutlineRegular,
  IconTrashOutlineRegular,
  Input,
  Tooltip,
  useClipboardCopy,
} from '@deepseek-ai/dsh-client-ui-primitives'
import type { InjectFace, PropsLocale, PropsRuntime, TranslateNS } from '@deepseek-ai/dsh-client-ui-slots'
import { filterFavorites, MAX_PROMPT_LENGTH } from './favorites.ts'
import type { FavoriteDraft, FavoritePrompt, FavoritesState } from './favorites.ts'
import type {} from './locales.ts'
import { css } from './styles.ts'

/** Registration-side business face of the favorites page. */
export interface PromptFavoritesInjected {
  hooks: {
    /** The browser-local collection; the renderer binds it as `useFavorites`. */
    favorites: {
      getSnapshot(): FavoritesState
      subscribe(listener: () => void): () => void
    }
  }
  /**
   * Save one new favorite.
   * @param draft - title and text to store.
   * @returns the stored record.
   */
  addFavorite(draft: FavoriteDraft): FavoritePrompt
  /**
   * Replace one favorite's title and text.
   * @param id - the record to replace.
   * @param draft - title and text to store.
   */
  updateFavorite(id: string, draft: FavoriteDraft): void
  /**
   * Drop one favorite.
   * @param id - the record to drop.
   */
  removeFavorite(id: string): void
  /**
   * Append a favorite to a Session's composer.
   * @param sessionId - the Session whose composer receives the text.
   * @param text - the prompt to append.
   * @returns whether the Session had a composer to write to.
   */
  fillDraft(sessionId: SessionId, text: string): boolean
}

/** Props of the page body: the addressed Session, the injected collection, and the dictionary. */
export type PromptFavoritesBodyProps =
  & Pick<PropsRuntime<'sidebar.right.pane.tab'>, 'sessionId'>
  & InjectFace<PromptFavoritesInjected>
  & PropsLocale<'promptFavorites'>

/** The editor's working copy: an existing favorite's id, or none while creating. */
interface EditorState {
  readonly id?: string
  readonly title: string
  readonly text: string
}

/** Props of one row: the record, its copy, its two-step delete state, and its callbacks. */
interface FavoriteRowProps {
  readonly favorite: FavoritePrompt
  readonly t: TranslateNS<'promptFavorites'>
  /** The delete confirmation replaces this row's delete action. */
  readonly confirming: boolean
  /** The last fill found no composer for this Session. */
  readonly unfilled: boolean
  readonly onFill: () => void
  readonly onEdit: () => void
  readonly onConfirmDelete: () => void
  readonly onCancelDelete: () => void
  readonly onRemove: () => void
}

/**
 * Render one saved prompt with its row actions.
 * @param props - the record, its copy, and its callbacks.
 * @returns the list item.
 */
function FavoriteRow({
  favorite, t, confirming, unfilled, onFill, onEdit, onConfirmDelete, onCancelDelete, onRemove,
}: FavoriteRowProps): ReactNode {
  const { copied, onCopy } = useClipboardCopy(favorite.text)
  return (
    <li className={css.row} data-favorite-id={favorite.id}>
      <div className={css.rowHead}>
        <span className={css.rowTitle} title={favorite.title} data-favorite-title>{favorite.title}</span>
        <span className={css.rowActions}>
          <Button variant="outline" size="sm" onClick={onFill} data-favorite-fill>{t('fill')}</Button>
          <Button variant="ghost" size="sm" onClick={onCopy} data-favorite-copy>
            {copied ? t('copied') : t('copy')}
          </Button>
          <Tooltip label={t('edit')}>
            <Button variant="ghost" size="sm" aria-label={t('edit')} onClick={onEdit}>
              <IconEditOutlineRegular />
            </Button>
          </Tooltip>
          {confirming
            ? (
              <>
                <Button variant="ghost" size="sm" className={css.danger} onClick={onRemove} data-favorite-remove>
                  {t('delete.confirm')}
                </Button>
                <Button variant="ghost" size="sm" onClick={onCancelDelete} data-favorite-keep>
                  {t('delete.cancel')}
                </Button>
              </>
              )
            : (
              <Tooltip label={t('delete')}>
                <Button variant="ghost" size="sm" aria-label={t('delete')} onClick={onConfirmDelete}>
                  <IconTrashOutlineRegular />
                </Button>
              </Tooltip>
              )}
        </span>
      </div>
      <p className={css.rowText} data-favorite-text>{favorite.text}</p>
      {unfilled && <p className={css.rowNotice} role="status">{t('fill.unavailable')}</p>}
    </li>
  )
}

/**
 * Render the favorites page.
 * @param props - the tab's runtime, the injected collection, and the dictionary.
 * @returns the page.
 */
export function PromptFavoritesBody(props: PromptFavoritesBodyProps): ReactNode {
  const { sessionId, useFavorites, addFavorite, updateFavorite, removeFavorite, fillDraft, t } = props
  const items = useFavorites(state => state.items)
  const [query, setQuery] = useState('')
  const [editor, setEditor] = useState<EditorState>()
  const [confirming, setConfirming] = useState<string>()
  const [unfilled, setUnfilled] = useState<string>()
  const visible = useMemo(() => filterFavorites(items, query), [items, query])
  const searching = query.trim() !== ''

  const save = (): void => {
    if (editor === undefined || editor.text.trim() === '') return
    const draft: FavoriteDraft = { title: editor.title, text: editor.text }
    if (editor.id === undefined) addFavorite(draft)
    else updateFavorite(editor.id, draft)
    setEditor(undefined)
  }

  return (
    <div className={css.page} data-prompt-favorites>
      <div className={css.header}>
        <Input
          className={css.search}
          icon={<IconSearchOutlineRegular />}
          value={query}
          placeholder={t('search.placeholder')}
          aria-label={t('search.label')}
          onChange={event => { setQuery(event.target.value) }}
          data-favorites-search
        />
        <Button
          variant="primary"
          size="sm"
          icon={<IconPlusOutlineRegular />}
          onClick={() => { setEditor({ title: '', text: '' }) }}
          data-favorites-new
        >
          {t('new')}
        </Button>
      </div>
      {editor !== undefined && (
        <form
          className={css.editor}
          data-favorites-editor
          onSubmit={(event) => { event.preventDefault(); save() }}
          onKeyDown={(event) => { if (event.key === 'Escape') setEditor(undefined) }}
        >
          <span className={css.editorHeading}>{t(editor.id === undefined ? 'editor.create' : 'editor.edit')}</span>
          <label className={css.field}>
            <span className={css.fieldLabel}>{t('editor.title')}</span>
            <Input
              value={editor.title}
              placeholder={t('editor.titlePlaceholder')}
              aria-label={t('editor.title')}
              onChange={(event) => { setEditor({ ...editor, title: event.target.value }) }}
              data-favorites-title
            />
          </label>
          <label className={css.field}>
            <span className={css.fieldLabel}>{t('editor.text')}</span>
            <textarea
              className={css.textarea}
              value={editor.text}
              rows={6}
              maxLength={MAX_PROMPT_LENGTH}
              autoFocus
              placeholder={t('editor.textPlaceholder')}
              aria-label={t('editor.text')}
              onChange={(event) => { setEditor({ ...editor, text: event.target.value }) }}
              data-favorites-text
            />
          </label>
          <div className={css.editorActions}>
            <Button type="submit" variant="primary" size="sm" disabled={editor.text.trim() === ''} data-favorites-save>
              {t('editor.save')}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => { setEditor(undefined) }} data-favorites-cancel>
              {t('editor.cancel')}
            </Button>
          </div>
        </form>
      )}
      <div className={css.summary} data-favorites-count>{t('count', { count: visible.length })}</div>
      {visible.length === 0
        ? (
          <div className={css.empty} data-favorites-empty={searching ? 'search' : 'none'}>
            <p className={css.emptyTitle}>{t(searching ? 'search.empty' : 'empty.title')}</p>
            {!searching && <p className={css.emptyHint}>{t('empty.hint')}</p>}
          </div>
          )
        : (
          <ul className={css.list} aria-label={t('list.label')}>
            {visible.map(favorite => (
              <FavoriteRow
                key={favorite.id}
                favorite={favorite}
                t={t}
                confirming={confirming === favorite.id}
                unfilled={unfilled === favorite.id}
                onFill={() => { setConfirming(undefined); setUnfilled(fillDraft(sessionId, favorite.text) ? undefined : favorite.id) }}
                onEdit={() => { setConfirming(undefined); setUnfilled(undefined); setEditor({ id: favorite.id, title: favorite.title, text: favorite.text }) }}
                onConfirmDelete={() => { setConfirming(favorite.id) }}
                onCancelDelete={() => { setConfirming(undefined) }}
                onRemove={() => { removeFavorite(favorite.id); setConfirming(undefined) }}
              />
            ))}
          </ul>
          )}
    </div>
  )
}
