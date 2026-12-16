/**
 * Diagram settings and Mermaid site configuration shared by the browser
 * preview and the `app_render` frontend executor, so both render with the same
 * Mermaid version, defaults and error handling.
 * @module @luoanb/dsh-mermaid-shared
 */

/** Diagram themes accepted by the rendering settings; `auto` follows the DSH palette. */
export const DIAGRAM_THEME_MODES = ['auto', 'default', 'neutral', 'dark', 'forest'] as const
export type DiagramThemeMode = (typeof DIAGRAM_THEME_MODES)[number]

/** Layout engines accepted by the rendering settings; `elk*` need the ELK layout loaders. */
export const DIAGRAM_LAYOUTS = [
  'dagre', 'elk', 'elk.stress', 'elk.force', 'elk.mrtree', 'elk.sporeOverlap', 'cose-bilkent', 'swimlane',
] as const
export type DiagramLayout = (typeof DIAGRAM_LAYOUTS)[number]

/** Diagram styles Mermaid understands. */
export const DIAGRAM_LOOKS = ['classic', 'handDrawn'] as const
export type DiagramLook = (typeof DIAGRAM_LOOKS)[number]

/** Flowchart edge curves accepted by the rendering settings. */
export const DIAGRAM_CURVES = [
  'basis', 'linear', 'step', 'stepBefore', 'stepAfter', 'natural', 'cardinal', 'monotoneX', 'monotoneY',
] as const
export type DiagramCurve = (typeof DIAGRAM_CURVES)[number]

/** One resolved set of diagram rendering settings. */
export interface DiagramSettings {
  readonly theme: DiagramThemeMode
  readonly layout: DiagramLayout
  readonly look: DiagramLook
  readonly fontSize: number
  readonly nodeSpacing: number
  readonly rankSpacing: number
  readonly padding: number
  readonly curve: DiagramCurve
  readonly wrappingWidth: number
}

/** Settings in force before any Host configuration arrives; ELK is the default layout. */
export const DEFAULT_DIAGRAM_SETTINGS: DiagramSettings = Object.freeze({
  theme: 'auto',
  layout: 'elk',
  look: 'classic',
  fontSize: 16,
  nodeSpacing: 50,
  rankSpacing: 50,
  padding: 15,
  curve: 'basis',
  wrappingWidth: 200,
})

/** A Mermaid theme already resolved from the settings and, when available, the DSH palette. */
export interface ResolvedDiagramTheme {
  /** Mermaid theme name (`base` when DSH theme variables are supplied). */
  readonly theme: string
  /** Whether Mermaid should treat the diagram as dark. */
  readonly darkMode: boolean
  /** Theme variables overriding the named theme. */
  readonly themeVariables?: Record<string, string>
}

/** Options that differ between the page preview and the rasterized executor. */
export interface MermaidConfigurationOptions {
  /**
   * Render labels as HTML inside `foreignObject`. The executor disables it so
   * the SVG remains strict XML that a canvas can decode; the preview enables it.
   */
  readonly htmlLabels: boolean
}

/**
 * Build the Mermaid site configuration for one settings snapshot.
 * @param settings - the diagram settings in force.
 * @param resolved - the theme resolved for this render.
 * @param options - renderer-specific label mode.
 * @returns the configuration passed to `initialize`.
 */
export function mermaidConfiguration(
  settings: DiagramSettings,
  resolved: ResolvedDiagramTheme,
  options: MermaidConfigurationOptions,
): Record<string, unknown> {
  const configuration: Record<string, unknown> = {
    startOnLoad: false,
    securityLevel: 'strict',
    // On a parse or render failure Mermaid otherwise appends its error diagram
    // to a temporary node in document.body and leaves it there; the caller
    // already reports the failure, so suppress the document mutation.
    suppressErrorRendering: true,
    theme: resolved.theme,
    darkMode: resolved.darkMode,
    fontFamily: 'inherit',
    fontSize: settings.fontSize,
    htmlLabels: options.htmlLabels,
    layout: settings.layout,
    look: settings.look,
    flowchart: {
      // Both callers size the rendered SVG themselves from its viewport.
      useMaxWidth: false,
      nodeSpacing: settings.nodeSpacing,
      rankSpacing: settings.rankSpacing,
      padding: settings.padding,
      curve: settings.curve,
      wrappingWidth: settings.wrappingWidth,
    },
    sequence: { useMaxWidth: false },
  }
  if (resolved.themeVariables !== undefined) configuration.themeVariables = resolved.themeVariables
  return configuration
}

/** A size in CSS pixels. */
export interface ImageSize {
  readonly width: number
  readonly height: number
}

/**
 * Read the intrinsic size of a rendered SVG document from its viewBox, or its
 * numeric width/height attributes.
 * @param svg - self-contained SVG document text.
 * @returns the document size, or undefined when it declares no positive size.
 */
export function parseSvgSize(svg: string): ImageSize | undefined {
  const open = /<svg\b[^>]*>/iu.exec(svg)?.[0]
  if (open === undefined) return undefined
  const viewBox = /\bviewBox\s*=\s*["']([^"']+)["']/iu.exec(open)?.[1]
  if (viewBox !== undefined) {
    const parts = viewBox.trim().split(/[\s,]+/u).map(Number)
    const width = parts[2]
    const height = parts[3]
    if (parts.length === 4 && width !== undefined && height !== undefined && width > 0 && height > 0) {
      return { width, height }
    }
  }
  const width = Number(/\bwidth\s*=\s*["']([\d.]+)(?:px)?["']/iu.exec(open)?.[1])
  const height = Number(/\bheight\s*=\s*["']([\d.]+)(?:px)?["']/iu.exec(open)?.[1])
  if (Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0) return { width, height }
  return undefined
}
