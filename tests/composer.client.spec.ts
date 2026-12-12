/** The composer bridge: appending a favorite into one Session's draft. */
import { describe, expect, it, vi } from 'vitest'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import { createComposerBridge } from '../src/client/composer.ts'
import type { ComposerConversation, ComposerInput, ComposerScope } from '../src/client/composer.ts'

const SESSION = 's-1' as SessionId

/** One scope over a draft the bridge may write and focus. */
function harness(draft = '') {
  const setDraft = vi.fn<(draft: string) => void>()
  const focus = vi.fn<() => void>()
  const input: ComposerInput = { state: { getSnapshot: () => ({ draft }) }, setDraft, focus }
  const conversation: ComposerConversation = { input: { for: () => input } }
  const scope: ComposerScope = { get: name => name === 'conversation' ? conversation : undefined }
  return { scope, setDraft, focus }
}

describe('createComposerBridge', () => {
  it('fills an empty draft and focuses the composer', () => {
    const { scope, setDraft, focus } = harness('')
    expect(createComposerBridge({ scope: () => scope })(SESSION, 'Refactor this module.')).toBe(true)
    expect(setDraft).toHaveBeenCalledWith('Refactor this module.')
    expect(focus).toHaveBeenCalledTimes(1)
  })

  it('appends below a draft the reader already started', () => {
    const { scope, setDraft } = harness('Explain the change')
    expect(createComposerBridge({ scope: () => scope })(SESSION, 'Then list the risks.')).toBe(true)
    expect(setDraft).toHaveBeenCalledWith('Explain the change\n\nThen list the risks.')
  })

  it('treats a whitespace-only draft as empty', () => {
    const { scope, setDraft } = harness('  \n ')
    createComposerBridge({ scope: () => scope })(SESSION, 'Review the diff.')
    expect(setDraft).toHaveBeenCalledWith('Review the diff.')
  })

  it('addresses the requested Session', () => {
    const scope = vi.fn((_sessionId: SessionId): ComposerScope | undefined => undefined)
    expect(createComposerBridge({ scope })(SESSION, 'Text')).toBe(false)
    expect(scope).toHaveBeenCalledWith(SESSION)
  })

  it('reports a scope without the Conversation service', () => {
    const scope: ComposerScope = { get: () => undefined }
    expect(createComposerBridge({ scope: () => scope })(SESSION, 'Text')).toBe(false)
  })
})
