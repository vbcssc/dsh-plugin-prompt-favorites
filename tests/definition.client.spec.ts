/** The static tab type and its guide card. */
import { describe, expect, it } from 'vitest'
import { IconSaveOutlineRegular } from '@deepseek-ai/dsh-client-ui-primitives'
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

  it('offers one guide card that opens the page', () => {
    const [entry] = definition.guide ?? []
    expect(entry?.id).toBe('saved')
    expect(entry?.order).toBe(40)
    expect(entry?.icon).toBe(IconSaveOutlineRegular)
    expect(entry?.title()).toBe(zh['guide.title'])
    expect(entry?.description()).toBe(zh['guide.description'])
  })
})
