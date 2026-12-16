// @vitest-environment jsdom
/** The guide's More menu row: closes the menu and opens the favorites page. */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render } from '@testing-library/react'
import { makeTranslate } from './translate.ts'
import { zh } from '../src/client/locales.ts'
import { MoreMenuRow } from '../src/client/MoreMenuRow.tsx'
import type { MoreMenuRowProps } from '../src/client/MoreMenuRow.tsx'

afterEach(() => { cleanup() })

/** Mount the row over a scripted menu and open callback. */
function mount() {
  const onDismiss = vi.fn()
  const openFavorites = vi.fn()
  const props: MoreMenuRowProps = {
    entries: [],
    onOpen: vi.fn(),
    onPinnedChange: vi.fn(),
    onDismiss,
    openFavorites,
    t: makeTranslate(zh),
  }
  const view = render(<MoreMenuRow {...props} />)
  return { view, onDismiss, openFavorites }
}

describe('MoreMenuRow', () => {
  it('is labelled with the page name', () => {
    const { view } = mount()
    expect(view.getByRole('menuitem').textContent).toBe(zh['type.label'])
  })

  it('closes the menu and opens the page on select', () => {
    const { view, onDismiss, openFavorites } = mount()
    fireEvent.click(view.getByRole('menuitem'))
    expect(onDismiss).toHaveBeenCalledTimes(1)
    expect(openFavorites).toHaveBeenCalledTimes(1)
  })
})

