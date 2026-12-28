export type Command =
  | 'left'
  | 'right'
  | 'next'
  | 'prev'
  | 'lineDown'
  | 'lineUp'
  | 'chapterStart'
  | 'chapterEnd'
  | 'toc'
  | 'toggleFlow'
  | 'togglePageStrip'
  | 'zoomIn'
  | 'zoomOut'
  | 'zoomReset'
  | 'settings'
  | 'cycleTheme'
  | 'fontBigger'
  | 'fontSmaller'
  | 'fullscreen'
  | 'reload'
  | 'open'
  | 'closeWindow'
  | 'escape'

type Key = Pick<KeyboardEvent, 'key' | 'code' | 'shiftKey' | 'ctrlKey' | 'altKey' | 'metaKey'>

/**
 * The key as the shortcuts name it: what it types when that is Latin (so
 * AZERTY's or QWERTZ's letters stay theirs), else, for a letter or the comma,
 * its place on a US keyboard (T is T in a Ukrainian layout too); letters in
 * lower case; other keys (arrows, F11, dead keys) by what they are.
 */
function shortcutKey(e: Key) {
  if (e.key.length > 1) return e.key
  if (/[\x20-\x7e]/.test(e.key)) return e.key.toLowerCase()
  if (e.code.startsWith('Key')) return e.code.slice(3).toLowerCase()
  return e.code === 'Comma' ? ',' : e.key
}

/** Maps a key press to a reader command; `null` leaves it to the browser. */
export function commandFor(e: Key): Command | null {
  if (e.altKey || e.metaKey) return null
  const key = shortcutKey(e)
  if (e.ctrlKey) {
    switch (key) {
      case '=':
      case '+':
        return 'fontBigger'
      case '-':
        return 'fontSmaller'
      case ',':
        return 'settings'
      case 'o':
        return 'open'
      case 'w':
        return 'closeWindow'
    }
    return null
  }
  // Letters work with or without Shift / Caps Lock, in any keyboard layout.
  switch (key) {
    case 'ArrowLeft':
      return 'left'
    case 'ArrowRight':
      return 'right'
    case 'ArrowDown':
      return 'lineDown'
    case 'ArrowUp':
      return 'lineUp'
    case 'PageDown':
      return 'next'
    case 'PageUp':
      return 'prev'
    case ' ':
      return e.shiftKey ? 'prev' : 'next'
    case 'Home':
      return 'chapterStart'
    case 'End':
      return 'chapterEnd'
    case 't':
      return 'toc'
    case 'm':
      return 'toggleFlow'
    case 'p':
      return 'togglePageStrip'
    case '+':
    case '=':
      return 'zoomIn'
    case '-':
    case '_':
      return 'zoomOut'
    case '0':
      return 'zoomReset'
    case 's':
      return 'settings'
    case 'd':
      return 'cycleTheme'
    case 'F11':
      return 'fullscreen'
    case 'F5':
      return 'reload'
    case 'Escape':
      return 'escape'
  }
  return null
}
