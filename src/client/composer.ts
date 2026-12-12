/**
 * The composer bridge: fill one Session's draft from the favorites page.
 *
 * The page lives in the right Sidebar, outside the Conversation tree, so it
 * reaches the resident input facade through the Session's retained scope — the
 * same scope Conversation's own actions resolve through. The interfaces below
 * state only the members this bridge reads, so a spec supplies a scope without
 * a whole Session Controller.
 */
import type { SessionId } from '@deepseek-ai/dsh-session/types'

/** The resident input facade slice the bridge writes and focuses. */
export interface ComposerInput {
  /** Draft and submit state of the editor. */
  readonly state: { getSnapshot(): { readonly draft: string } }
  /**
   * Replace the editor's draft.
   * @param draft - clipboard-text projection to show.
   */
  setDraft(draft: string): void
  /** Move keyboard focus into the editor. */
  focus(): void
}

/** The Conversation service slice the bridge resolves the editor through. */
export interface ComposerConversation {
  input: {
    /**
     * Resolve one Session's input facade.
     * @param scope - the Session's retained scope.
     * @returns the facade that writes that Session's draft.
     */
    for(scope: ComposerScope): ComposerInput
  }
}

/** The retained Session scope slice the bridge reads the Conversation service from. */
export interface ComposerScope {
  /**
   * Resolve a service on this scope.
   * @param name - service name.
   * @returns the Conversation service, or undefined when the scope has none.
   */
  get(name: 'conversation'): ComposerConversation | undefined
}

/** The Session roster slice the bridge resolves retained scopes through. */
export interface ComposerSessions {
  /**
   * Borrow a Session's retained scope.
   * @param sessionId - the Session to address.
   * @returns the scope, or undefined when that Session is not retained.
   */
  scope(sessionId: SessionId): ComposerScope | undefined
}

/**
 * Fill one Session's composer with a favorite's text.
 *
 * The text is appended below an existing draft rather than replacing it, so a
 * favorite can complete a prompt the reader has already started.
 */
export type FillDraft = (sessionId: SessionId, text: string) => boolean

/**
 * Build the bridge over the Session roster.
 * @param sessions - the roster that owns retained Session scopes.
 * @returns a fill that appends below an existing draft, or reports false when
 * the Session has no retained composer to write to.
 */
export function createComposerBridge(sessions: ComposerSessions): FillDraft {
  return (sessionId, text) => {
    const scope = sessions.scope(sessionId)
    if (scope === undefined) return false
    const conversation = scope.get('conversation')
    if (conversation === undefined) return false
    const input = conversation.input.for(scope)
    const current = input.state.getSnapshot().draft
    input.setDraft(current.trim() === '' ? text : `${current}\n\n${text}`)
    input.focus()
    return true
  }
}
