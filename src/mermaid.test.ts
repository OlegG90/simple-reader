// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { renderMermaid, standaloneSvg } from './mermaid'

describe('renderMermaid', () => {
  it.each(['flowchart LR\n A[Start] -->|yes| B', 'sequenceDiagram\n A->>B: hi', 'pie title S\n "a": 60\n "b": 40'])(
    'defines every variable the image uses: %s',
    async source => {
      const { svg } = await renderMermaid(source)
      const used = [...svg.matchAll(/var\((--_[\w-]+)/g)].map(match => match[1])
      const defined = new Set([...svg.matchAll(/(--_[\w-]+)\s*:/g)].map(match => match[1]))
      expect(used.length).toBeGreaterThan(0)
      expect(used.filter(name => !defined.has(name))).toEqual([])
    },
  )
})

describe('standaloneSvg', () => {
  it('turns inline markup into well-formed XML with its own size', () => {
    const markup =
      '<svg id="d" width="100%" style="max-width: 300px; --_mb: #eeeeee" viewBox="-8 -8 300 120">' +
      '<foreignObject><div>A<br>B</div></foreignObject></svg>'
    const { svg: xml, width } = standaloneSvg(markup)
    expect(width).toBe(300 / 16)
    const svg = new DOMParser().parseFromString(xml, 'image/svg+xml').documentElement
    expect(svg.querySelector('parsererror')).toBeNull()
    expect(svg.namespaceURI).toBe('http://www.w3.org/2000/svg')
    expect(svg.getAttribute('width')).toBe('300')
    expect(svg.getAttribute('height')).toBe('120')
    // The size goes; the variables Mermaid colours the diagram with stay.
    expect(svg.getAttribute('style')).not.toContain('max-width')
    expect(svg.getAttribute('style')).toMatch(/--_mb:\s*#eeeeee/)
    expect(xml).toContain('<br />')
  })

  it('fails when there is no diagram, or it has no size', () => {
    expect(() => standaloneSvg('<p>oops</p>')).toThrow()
    expect(() => standaloneSvg('<svg width="100%"></svg>')).toThrow()
  })
})
