/** DSH theme tokens and Mermaid theme selection for the diagram previews. */

import type { DiagramSettings, DiagramThemeMode } from '../config.ts'

/** Mermaid theme names this preview can select. */
export type ResolvedMermaidTheme = Exclude<DiagramThemeMode, 'auto'> | 'base'

/** Palette the DSH page exposes as custom properties. */
export interface DshThemeTokens {
  readonly background: string
  readonly layer1: string
  readonly layer2: string
  readonly overlay: string
  readonly border: string
  readonly borderStrong: string
  readonly brand: string
  readonly text: string
  readonly textSecondary: string
  readonly error: string
  readonly success: string
  readonly warn: string
  readonly idle: string
}

const TOKEN_VARIABLES: Readonly<Record<keyof DshThemeTokens, string>> = {
  background: '--dsw-alias-bg-base',
  layer1: '--dsw-alias-bg-layer-1',
  layer2: '--dsw-alias-bg-layer-2',
  overlay: '--dsw-alias-bg-overlay',
  border: '--dsw-alias-border-l1',
  borderStrong: '--dsw-alias-border-l2',
  brand: '--dsw-alias-brand-primary',
  text: '--dsw-alias-label-primary',
  textSecondary: '--dsw-alias-label-secondary',
  error: '--dsw-alias-state-error-primary',
  success: '--dsw-alias-state-success-primary',
  warn: '--dsw-alias-state-warn-primary',
  idle: '--dsw-alias-state-idle-primary',
}

/**
 * Classify one CSS colour expression by its perceived luminance.
 * @param value - an `rgb()`/`rgba()` computed colour, or any other value.
 * @returns true for a dark colour, false for a light one, undefined when unparsable.
 */
export function isDarkColor(value: string): boolean | undefined {
  const match = /rgba?\(\s*(\d+(?:\.\d+)?)\s*[, ]\s*(\d+(?:\.\d+)?)\s*[, ]\s*(\d+(?:\.\d+)?)/iu.exec(value)
  if (match === null) return undefined
  const [red, green, blue] = [Number(match[1]), Number(match[2]), Number(match[3])]
  if (![red, green, blue].every(part => Number.isFinite(part))) return undefined
  // Rec. 709 luma; the mid-point separates the shipped light and dark surfaces.
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue > 128 ? false : true
}

/**
 * Choose the diagram theme matching the page surface behind the preview.
 * @returns the dark theme for a dark surface.
 */
export function pageTheme(): 'default' | 'dark' {
  if (typeof window === 'undefined' || typeof document === 'undefined') return 'default'
  const surface = getComputedStyle(document.body).backgroundColor
  const dark = isDarkColor(surface)
    ?? window.matchMedia?.('(prefers-color-scheme: dark)').matches === true
  return dark ? 'dark' : 'default'
}

/**
 * Read the DSH palette of the current page theme.
 * @returns every token, or undefined outside the Web UI or when one is missing.
 */
export function readDshThemeTokens(): DshThemeTokens | undefined {
  if (typeof window === 'undefined' || typeof document === 'undefined') return undefined
  const style = getComputedStyle(document.documentElement)
  const values: Partial<Record<keyof DshThemeTokens, string>> = {}
  for (const key of Object.keys(TOKEN_VARIABLES) as (keyof DshThemeTokens)[]) {
    const value = style.getPropertyValue(TOKEN_VARIABLES[key]).trim()
    if (value.length === 0) return undefined
    values[key] = value
  }
  return values as DshThemeTokens
}

/**
 * Mermaid `base` theme variables derived from one DSH palette.
 * @param tokens - the page's resolved DSH token values.
 * @param fontSize - the configured base font size in pixels.
 * @returns themeVariables accepted by Mermaid's `base` theme.
 */
export function mermaidThemeVariables(tokens: DshThemeTokens, fontSize: number): Record<string, string> {
  return {
    primaryColor: tokens.layer1,
    primaryTextColor: tokens.text,
    primaryBorderColor: tokens.borderStrong,
    lineColor: tokens.borderStrong,
    secondaryColor: tokens.layer2,
    tertiaryColor: tokens.overlay,
    background: tokens.background,
    mainBkg: tokens.layer1,
    secondBkg: tokens.layer2,
    nodeBorder: tokens.borderStrong,
    clusterBkg: tokens.layer2,
    clusterBorder: tokens.borderStrong,
    titleColor: tokens.text,
    edgeLabelBackground: tokens.background,
    textColor: tokens.text,
    labelTextColor: tokens.text,
    labelBoxBkgColor: tokens.layer2,
    labelBoxBorderColor: tokens.borderStrong,
    noteBkgColor: tokens.layer2,
    noteTextColor: tokens.text,
    noteBorderColor: tokens.borderStrong,
    actorBkg: tokens.layer1,
    actorBorder: tokens.borderStrong,
    actorTextColor: tokens.text,
    actorLineColor: tokens.borderStrong,
    signalColor: tokens.textSecondary,
    signalTextColor: tokens.text,
    activationBkgColor: tokens.layer2,
    activationBorderColor: tokens.borderStrong,
    sequenceNumberColor: tokens.background,
    fontSize: `${String(fontSize)}px`,
    fontFamily: 'inherit',
  }
}

/** Resolved theme for one render: Mermaid theme name, dark flag, and optional variables. */
export interface DiagramThemeResolution {
  readonly theme: ResolvedMermaidTheme
  readonly darkMode: boolean
  readonly themeVariables?: Record<string, string>
}

/**
 * Choose the Mermaid theme for one settings snapshot and page palette.
 * @param settings - the diagram settings in force.
 * @param tokens - the page's DSH tokens, when available.
 * @returns the Mermaid theme, dark flag, and variables for this render.
 */
export function resolveDiagramTheme(
  settings: DiagramSettings,
  tokens: DshThemeTokens | undefined,
): DiagramThemeResolution {
  if (settings.theme !== 'auto') return { theme: settings.theme, darkMode: settings.theme === 'dark' }
  const fallback = pageTheme()
  if (tokens === undefined) return { theme: fallback, darkMode: fallback === 'dark' }
  return {
    theme: 'base',
    darkMode: isDarkColor(tokens.background) ?? fallback === 'dark',
    themeVariables: mermaidThemeVariables(tokens, settings.fontSize),
  }
}
