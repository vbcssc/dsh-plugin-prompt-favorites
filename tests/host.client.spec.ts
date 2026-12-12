/** The node half mounts no browser code. */
import { describe, expect, it } from 'vitest'
import { apply } from '../src/index.ts'

describe('ui-prompt-favorites host half', () => {
  it('contributes nothing on the Host', () => {
    expect(apply()).toBeUndefined()
  })
})
