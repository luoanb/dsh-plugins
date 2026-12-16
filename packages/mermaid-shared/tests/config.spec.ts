import { describe, expect, it } from 'vitest'
import {
  DEFAULT_DIAGRAM_SETTINGS, mermaidConfiguration, parseSvgSize,
} from '../src/index.ts'

describe('shared diagram defaults', () => {
  it('uses ELK as the default layout', () => {
    expect(DEFAULT_DIAGRAM_SETTINGS.layout).toBe('elk')
  })

  it('builds one Mermaid configuration for both renderers', () => {
    const configuration = mermaidConfiguration(
      { ...DEFAULT_DIAGRAM_SETTINGS, nodeSpacing: 30 },
      { theme: 'base', darkMode: true, themeVariables: { primaryColor: '#123456' } },
      { htmlLabels: false },
    )
    expect(configuration).toMatchObject({
      startOnLoad: false,
      securityLevel: 'strict',
      suppressErrorRendering: true,
      theme: 'base',
      darkMode: true,
      htmlLabels: false,
      layout: 'elk',
      fontSize: 16,
      themeVariables: { primaryColor: '#123456' },
      flowchart: { useMaxWidth: false, nodeSpacing: 30, rankSpacing: 50 },
      sequence: { useMaxWidth: false },
    })
  })
})

describe('shared SVG viewport parsing', () => {
  it('reads the viewBox or numeric size attributes', () => {
    expect(parseSvgSize('<svg viewBox="0 0 320 180"></svg>')).toEqual({ width: 320, height: 180 })
    expect(parseSvgSize('<svg width="300px" height="150"></svg>')).toEqual({ width: 300, height: 150 })
    expect(parseSvgSize('<svg width="100%" height="100%"></svg>')).toBeUndefined()
  })
})
