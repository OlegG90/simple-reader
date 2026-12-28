import { el, type Thumbnails } from 'reader-core'

/** How wide a page is drawn (its box in style.css is as wide). */
const THUMBNAIL_PX = 116

interface PageItem {
  button: HTMLButtonElement
  /** Holds the page's picture; keeps its place while the picture isn't drawn. */
  sheet: HTMLElement
}

/** The pages of a PDF as small pictures, one under another. Only those near the visible part are drawn and kept. */
export function createPageStrip(host: HTMLElement, onPick: (index: number) => void) {
  let thumbnails: Thumbnails | null = null
  let items: PageItem[] = []
  let observer: IntersectionObserver | null = null
  let current = 0
  /** Pages in the visible part of the strip or about a screen away from it. */
  const near = new Set<number>()
  /** Pages of `near` that are drawn, or couldn't be. */
  const done = new Set<number>()
  let drawing: { index: number; abort: AbortController } | null = null

  /** Draws the pages of `near` one by one, those in its middle (what the reader sees) first. */
  async function drawNear() {
    if (drawing || !thumbnails) return
    const waiting = [...near].filter(i => !done.has(i))
    if (!waiting.length) return
    const middle = (Math.min(...near) + Math.max(...near)) / 2
    const index = waiting.reduce((a, b) => (Math.abs(b - middle) < Math.abs(a - middle) ? b : a))
    const own = (drawing = { index, abort: new AbortController() })
    const { signal } = own.abort
    try {
      const picture = await thumbnails.draw(index, THUMBNAIL_PX, signal)
      if (signal.aborted) return
      place(picture, items[index].sheet)
      done.add(index)
    } catch (e) {
      if (signal.aborted) return
      console.error(e)
      done.add(index)
    } finally {
      if (drawing === own) {
        drawing = null
        void drawNear()
      }
    }
  }

  function place(picture: HTMLCanvasElement, sheet: HTMLElement) {
    const page = items[current].button
    const inView = isInView(page)
    // Stays when the picture goes, so the strip doesn't jump.
    sheet.style.aspectRatio = `${picture.width} / ${picture.height}`
    sheet.replaceChildren(picture)
    // Tall pages above the one on screen could push it out.
    if (inView && !isInView(page)) page.scrollIntoView({ block: 'nearest' })
  }

  function isInView(page: HTMLElement) {
    const { top, bottom } = host.getBoundingClientRect()
    const box = page.getBoundingClientRect()
    return box.top >= top - 1 && box.bottom <= bottom + 1
  }

  function leave(index: number) {
    near.delete(index)
    done.delete(index)
    items[index].sheet.replaceChildren()
    if (drawing?.index === index) drawing.abort.abort()
  }

  function onScroll(entries: IntersectionObserverEntry[]) {
    for (const { target, isIntersecting } of entries) {
      const index = Number((target as HTMLElement).dataset.index)
      if (isIntersecting) near.add(index)
      else if (near.has(index)) leave(index)
    }
    void drawNear()
  }

  function pageItem(index: number): PageItem {
    const sheet = el('span', { className: 'sheet' })
    const label = String(index + 1)
    const button = el(
      'button',
      { title: `Page ${label}`, tabIndex: -1, onclick: () => onPick(index) },
      sheet,
      el('span', { textContent: label }),
    )
    button.dataset.index = String(index)
    return { button, sheet }
  }

  /** Marks the page on screen; it is also the one that Tab reaches. */
  function mark(index: number) {
    for (const i of [current, index]) {
      const button = items[i]?.button
      if (!button) continue
      button.ariaCurrent = i === index ? 'page' : null
      button.tabIndex = i === index ? 0 : -1
    }
    current = index
    return items[index]?.button
  }

  function hide() {
    drawing?.abort.abort()
    drawing = null
    observer?.disconnect()
    observer = null
    thumbnails = null
    items = []
    near.clear()
    done.clear()
    host.replaceChildren()
    host.hidden = true
  }

  return {
    /** Shows the pages of a book, with the one at `index` in the middle. */
    show(book: Thumbnails, index: number) {
      hide()
      thumbnails = book
      items = Array.from({ length: book.count }, (_, i) => pageItem(i))
      host.replaceChildren(...items.map(item => item.button))
      host.hidden = false
      mark(index)?.scrollIntoView({ block: 'center' })
      observer = new IntersectionObserver(onScroll, { root: host, rootMargin: '100% 0px' })
      for (const { button } of items) observer.observe(button)
    },
    hide,
    /** Marks the page on screen, and brings it into the visible part. */
    setCurrent(index: number) {
      if (index !== current) mark(index)?.scrollIntoView({ block: 'nearest' })
    },
  }
}
