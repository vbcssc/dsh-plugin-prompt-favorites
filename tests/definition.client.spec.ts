/** The static tab type. */
import { describe, expect, it } from 'vitest'
import { makeTranslate } from './translate.ts'
import { PROMPT_FAVORITES_ID, PROMPT_FAVORITES_KIND, promptFavoritesDefinition } from '../src/client/definition.tsx'
import { zh } from '../src/client/locales.ts'

const definition = promptFavoritesDefinition(makeTranslate(zh))

describe('promptFavoritesDefinition', () => {
  it('declares an extension-band page type named by the package', () => {
    expect(definition.id).toBe(PROMPT_FAVORITES_ID)
    expect(definition.kind).toBe(PROMPT_FAVORITES_KIND)
    expect(definition.priority).toBeUndefined()
    expect(definition.patterns).toBeUndefined()
    expect(definition.title()).toBe(zh['type.label'])
  })

  it('contributes no guide card, leaving the start page to its own cards', () => {
    expect(definition.guide).toBeUndefined()
  })
})

