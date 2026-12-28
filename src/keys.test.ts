import { describe, expect, it } from 'vitest'
import { commandFor } from './keys'

const key = (k: string, mods: Partial<Record<'shiftKey' | 'ctrlKey' | 'altKey' | 'metaKey', boolean>> = {}) =>
  commandFor({ key: k, code: '', shiftKey: false, ctrlKey: false, altKey: false, metaKey: false, ...mods })

describe('commandFor', () => {
  it('maps page turning keys', () => {
    expect(key('ArrowRight')).toBe('right')
    expect(key('PageDown')).toBe('next')
    expect(key(' ')).toBe('next')
    expect(key(' ', { shiftKey: true })).toBe('prev')
  })

  it('maps appearance shortcuts', () => {
    expect(key('s')).toBe('settings')
    expect(key(',', { ctrlKey: true })).toBe('settings')
    expect(key('D')).toBe('cycleTheme')
    expect(key('=', { ctrlKey: true })).toBe('fontBigger')
    expect(key('+', { ctrlKey: true })).toBe('fontBigger')
    expect(key('-', { ctrlKey: true })).toBe('fontSmaller')
  })

  it('maps fixed-layout zoom keys', () => {
    expect(key('+')).toBe('zoomIn')
    expect(key('=')).toBe('zoomIn')
    expect(key('-')).toBe('zoomOut')
    expect(key('_')).toBe('zoomOut')
    expect(key('0')).toBe('zoomReset')
    // Ctrl+= / Ctrl+- keep meaning font size for reflowable books.
    expect(key('=', { ctrlKey: true })).toBe('fontBigger')
    expect(key('-', { ctrlKey: true })).toBe('fontSmaller')
  })

  it('maps window shortcuts', () => {
    expect(key('o', { ctrlKey: true })).toBe('open')
    expect(key('W', { ctrlKey: true, shiftKey: true })).toBe('closeWindow')
    expect(key('F5')).toBe('reload')
  })

  it('leaves other combinations to the browser', () => {
    expect(key('s', { ctrlKey: true })).toBeNull()
    expect(key('ArrowRight', { altKey: true })).toBeNull()
    expect(key('x')).toBeNull()
  })

  it("works in any keyboard layout (by the key's place)", () => {
    const at = (k: string, code: string, mods = {}) =>
      commandFor({ key: k, code, shiftKey: false, ctrlKey: false, altKey: false, metaKey: false, ...mods })
    expect(at('е', 'KeyT')).toBe('toc')
    expect(at('І', 'KeyS', { shiftKey: true })).toBe('settings')
    expect(at('ь', 'KeyM')).toBe('toggleFlow')
    expect(at('з', 'KeyP')).toBe('togglePageStrip')
    expect(at('в', 'KeyD')).toBe('cycleTheme')
    expect(at('б', 'Comma', { ctrlKey: true })).toBe('settings')
    expect(at('щ', 'KeyO', { ctrlKey: true })).toBe('open')
    expect(at('ц', 'KeyW', { ctrlKey: true })).toBe('closeWindow')
    expect(at(' ', 'Space')).toBe('next')
    expect(at('ArrowRight', 'ArrowRight')).toBe('right')
    // A Latin layout keeps its letters: AZERTY's "m" (where US has ";") is M.
    expect(at('m', 'Semicolon')).toBe('toggleFlow')
    expect(at('a', 'KeyQ')).toBeNull()
    // German keys where US has "-" and "=", and a key an input method took.
    expect(at('ß', 'Minus')).toBeNull()
    expect(at('Dead', 'Equal')).toBeNull()
    expect(at('Process', 'KeyT')).toBeNull()
  })
})
