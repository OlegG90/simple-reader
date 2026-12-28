// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPageStrip } from './page-strip'

/** jsdom has no layout: the tests say themselves which pages are near the visible part. */
let scroll: (near: number[], away?: number[]) => void
let host: HTMLElement

beforeEach(() => {
  host = document.createElement('nav')
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: (entries: object[]) => void) {
        const entries = (pages: number[], isIntersecting: boolean) =>
          pages.map(i => ({ target: host.children[i], isIntersecting }))
        scroll = (near, away = []) => callback([...entries(away, false), ...entries(near, true)])
      }
      observe() {}
      disconnect() {}
    },
  )
  Element.prototype.scrollIntoView = vi.fn()
})
afterEach(() => void vi.restoreAllMocks())

const picture = () => Object.assign(document.createElement('canvas'), { width: 200, height: 100 })
const drawnPages = () => [...host.children].flatMap((page, i) => (page.querySelector('canvas') ? [i] : []))

function setup(draw = vi.fn(async (_index: number, _width: number, _signal?: AbortSignal) => picture())) {
  const onPick = vi.fn()
  const strip = createPageStrip(host, onPick)
  strip.show({ count: 50, draw }, 3)
  return { strip, draw, onPick }
}

describe('page strip', () => {
  it('numbers the pages, marks the current one and reports a click', () => {
    const { strip, onPick } = setup()
    expect(host.hidden).toBe(false)
    expect(host.children).toHaveLength(50)
    const current = () => [...host.querySelectorAll('[aria-current]')].map(page => page.textContent)
    expect(current()).toEqual(['4'])
    strip.setCurrent(9)
    expect(current()).toEqual(['10'])
    ;(host.children[20] as HTMLElement).click()
    expect(onPick).toHaveBeenCalledWith(20)
  })

  it('draws only the pages near the visible part, and drops those left behind', async () => {
    const { draw } = setup()
    expect(draw).not.toHaveBeenCalled()
    scroll([0, 1, 2])
    await vi.waitFor(() => expect(drawnPages()).toEqual([0, 1, 2]))
    expect(draw.mock.calls[0][0]).toBe(1) // the middle first
    scroll([3, 4], [0, 1])
    await vi.waitFor(() => expect(drawnPages()).toEqual([2, 3, 4]))
    expect(draw).toHaveBeenCalledTimes(5)
    // The place of a dropped picture keeps its shape.
    expect(host.querySelector<HTMLElement>('.sheet')?.style.aspectRatio).toBe('200 / 100')
  })

  it('keeps the page on screen in view when a page above it turns out taller', async () => {
    setup()
    const current = host.children[3] as HTMLElement
    // The strip is 100 px high; drawing a page moves the current one down, past its end.
    vi.spyOn(host, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 160, 100))
    vi.spyOn(current, 'getBoundingClientRect').mockImplementation(
      () => new DOMRect(0, drawnPages().length ? 90 : 60, 132, 40),
    )
    const scrolled = vi.mocked(current.scrollIntoView)
    scrolled.mockClear()
    scroll([2])
    await vi.waitFor(() => expect(scrolled).toHaveBeenCalledWith({ block: 'nearest' }))
  })

  it('stops drawing a page that was left, and goes on with the next', async () => {
    const { draw } = setup(
      vi.fn((index: number, _width: number, signal?: AbortSignal) =>
        index === 0
          ? new Promise<HTMLCanvasElement>((_, reject) => signal?.addEventListener('abort', () => reject(signal.reason)))
          : Promise.resolve(picture()),
      ),
    )
    scroll([0])
    scroll([30], [0])
    await vi.waitFor(() => expect(drawnPages()).toEqual([30]))
    expect(draw).toHaveBeenCalledTimes(2)
  })

  it('leaves out a page that fails, once', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { draw } = setup(vi.fn(async index => (index === 1 ? Promise.reject(new Error('damaged')) : picture())))
    scroll([0, 1, 2])
    await vi.waitFor(() => expect(drawnPages()).toEqual([0, 2]))
    expect(draw).toHaveBeenCalledTimes(3)
    expect(error).toHaveBeenCalledOnce()
  })

  it('stops drawing when hidden', async () => {
    let signal: AbortSignal | undefined
    const { strip, draw } = setup(
      vi.fn((_index, _width, s) => {
        signal = s
        return new Promise<HTMLCanvasElement>(() => {})
      }),
    )
    scroll([0, 1])
    strip.hide()
    expect(signal?.aborted).toBe(true)
    expect(host.hidden).toBe(true)
    expect(host.children).toHaveLength(0)
    expect(draw).toHaveBeenCalledOnce()
  })
})
