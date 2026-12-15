import { describe, expect, it } from 'vitest'
import { DEFAULT_DIAGRAM_SETTINGS, type DiagramSettings } from '../src/config.ts'
import {
  isDarkColor, mermaidThemeVariables, resolveDiagramTheme, type DshThemeTokens,
} from '../src/client/theme.ts'

const tokens: DshThemeTokens = {
  background: 'rgb(18, 18, 20)',
  layer1: '#1f1f23',
  layer2: '#26262b',
  overlay: '#2c2c33',
  border: '#333333',
  borderStrong: '#444444',
  brand: '#5566ff',
  text: '#eeeeee',
  textSecondary: '#aaaaaa',
  error: '#ff0000',
  success: '#00ff00',
  warn: '#ffaa00',
  idle: '#888888',
}

const settings = (overrides: Partial<DiagramSettings> = {}): DiagramSettings => ({
  ...DEFAULT_DIAGRAM_SETTINGS,
  ...overrides,
})

describe('mermaid theme resolution', () => {
  it('uses Mermaid base with DSH tokens under auto', () => {
    const resolved = resolveDiagramTheme(settings(), tokens)
    expect(resolved.theme).toBe('base')
    expect(resolved.darkMode).toBe(true)
    expect(resolved.themeVariables?.primaryColor).toBe('#1f1f23')
    expect(resolved.themeVariables?.lineColor).toBe('#444444')
    expect(resolved.themeVariables?.background).toBe('rgb(18, 18, 20)')
    expect(resolved.themeVariables?.textColor).toBe('#eeeeee')
    expect(resolved.themeVariables?.fontSize).toBe('16px')
  })

  it('derives the fontSize variable from settings', () => {
    expect(mermaidThemeVariables(tokens, 19).fontSize).toBe('19px')
  })

  it('keeps an explicit Mermaid theme untouched', () => {
    const resolved = resolveDiagramTheme(settings({ theme: 'forest' }), tokens)
    expect(resolved).toEqual({ theme: 'forest', darkMode: false })
    const dark = resolveDiagramTheme(settings({ theme: 'dark' }), tokens)
    expect(dark).toEqual({ theme: 'dark', darkMode: true })
  })

  it('falls back without page tokens', () => {
    const resolved = resolveDiagramTheme(settings(), undefined)
    expect(['default', 'dark']).toContain(resolved.theme)
    expect(resolved.themeVariables).toBeUndefined()
    expect(resolved.darkMode).toBe(resolved.theme === 'dark')
  })

  it('classifies light and dark backgrounds', () => {
    expect(isDarkColor(tokens.background)).toBe(true)
    expect(isDarkColor('rgb(245, 245, 245)')).toBe(false)
    expect(isDarkColor('transparent')).toBeUndefined()
  })
})
