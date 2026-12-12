/**
 * The page's class names and stylesheet.
 *
 * A standalone plugin cannot rely on the shell's CSS Modules pipeline, so the
 * sheet travels as text and is injected once by the plugin body. Class names
 * are stable and prefixed: nothing else on the page can collide with them, and
 * a reader inspecting the DOM sees which plugin drew the node.
 */

/** Class names the page applies, keyed by the role each one plays. */
export const css = {
  page: 'dsh-pf-page',
  header: 'dsh-pf-header',
  search: 'dsh-pf-search',
  editor: 'dsh-pf-editor',
  editorHeading: 'dsh-pf-editor-heading',
  field: 'dsh-pf-field',
  fieldLabel: 'dsh-pf-field-label',
  textarea: 'dsh-pf-textarea',
  editorActions: 'dsh-pf-editor-actions',
  summary: 'dsh-pf-summary',
  list: 'dsh-pf-list',
  row: 'dsh-pf-row',
  rowHead: 'dsh-pf-row-head',
  rowTitle: 'dsh-pf-row-title',
  rowActions: 'dsh-pf-row-actions',
  rowText: 'dsh-pf-row-text',
  rowNotice: 'dsh-pf-row-notice',
  danger: 'dsh-pf-danger',
  empty: 'dsh-pf-empty',
  emptyTitle: 'dsh-pf-empty-title',
  emptyHint: 'dsh-pf-empty-hint',
} as const

/** The stylesheet text; every color, radius, and border comes from shell tokens. */
export const STYLE_TEXT = `
.dsh-pf-page {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  box-sizing: border-box;
  min-width: 0;
  min-height: 0;
  height: 100%;
  color: var(--dsw-alias-label-primary);
  font-size: var(--dsh-content-font-size-secondary, 13px);
  line-height: 1.5;
}
.dsh-pf-header {
  display: flex;
  flex: none;
  gap: 8px;
  align-items: center;
  padding: 8px 12px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l2);
}
.dsh-pf-search {
  flex: 1 1 auto;
  min-width: 0;
}
.dsh-pf-editor {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  background: var(--dsw-alias-bg-layer-1);
  border-bottom: 0.5px solid var(--dsw-alias-border-l2);
}
.dsh-pf-editor-heading {
  color: var(--dsw-alias-label-secondary);
  font-weight: 500;
}
.dsh-pf-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.dsh-pf-field-label {
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
}
.dsh-pf-textarea {
  box-sizing: border-box;
  width: 100%;
  min-height: 96px;
  max-height: 40vh;
  padding: 8px;
  resize: vertical;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  background: var(--dsw-alias-bg-base);
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm);
}
.dsh-pf-textarea:focus-visible {
  outline: none;
  border-color: var(--dsw-focus-ring-color);
  box-shadow: 0 0 0 1px var(--dsw-focus-ring-color);
}
.dsh-pf-editor-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
.dsh-pf-summary {
  flex: none;
  padding: 8px 12px 4px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
}
.dsh-pf-list {
  flex: 1 1 auto;
  min-height: 0;
  margin: 0;
  padding: 0 8px 12px;
  overflow: auto;
  list-style: none;
}
.dsh-pf-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 4px 0;
  padding: 10px 12px;
  background: var(--dsw-alias-bg-base);
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
}
.dsh-pf-row-head {
  display: flex;
  gap: 8px;
  align-items: flex-start;
}
.dsh-pf-row-title {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-pf-row-actions {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  gap: 2px;
  align-items: center;
  justify-content: flex-end;
}
/* Four lines of prompt text stay visible; the composer receives the whole text. */
.dsh-pf-row-text {
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  white-space: pre-wrap;
  word-break: break-word;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 4;
  line-clamp: 4;
}
.dsh-pf-row-notice {
  margin: 0;
  color: var(--dsw-alias-state-error-primary);
  font-size: 12px;
}
.dsh-pf-danger {
  color: var(--dsw-alias-state-error-primary);
}
.dsh-pf-empty {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 6px;
  align-items: center;
  justify-content: center;
  padding: 24px;
  text-align: center;
}
.dsh-pf-empty-title {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-weight: 500;
}
.dsh-pf-empty-hint {
  max-width: 320px;
  margin: 0;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
}
@media (hover: hover) {
  .dsh-pf-row:hover {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}
`

/** Id of the injected element, so a reload reuses one sheet per document. */
const STYLE_ID = 'dsh-plugin-prompt-favorites-styles'

/**
 * Inject the page stylesheet, once per document.
 * @returns the disposer that removes the sheet this call created.
 */
export function injectStyles(): () => void {
  if (document.getElementById(STYLE_ID) !== null) return () => {}
  const element = document.createElement('style')
  element.id = STYLE_ID
  element.textContent = STYLE_TEXT
  document.head.appendChild(element)
  return () => { element.remove() }
}
