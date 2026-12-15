/**
 * Page-side Mermaid renderer: loads the pinned library once, renders one source
 * under the plugin's synced settings and `securityLevel: 'strict'`, and returns
 * self-contained SVG. Rendering is serialized because Mermaid identifies its
 * temporary DOM node by caller id.
 * @module @luoanb/dsh-client-ui-mermaid-preview/src/client/mermaid
 */

import type { DiagramSettings } from '../config.ts'
import { readDshThemeTokens, resolveDiagramTheme } from './theme.ts'

export { isDarkColor } from './theme.ts'

/** Failure raised when Mermaid cannot parse or render a source. */
export class MermaidRenderError extends Error {
  /** Stable failure code this module reports. */
  readonly code = 'mermaid-invalid' as const

  constructor(message: string, options?: ErrorOptions) {
    super(message, options)
    this.name = 'MermaidRenderError'
  }
}

/** The subset of the Mermaid API this module uses. */
interface MermaidApi {
  initialize(config: Record<string, unknown>): void
  render(id: string, text: string): Promise<{ svg: string }>
}

let loaded: Promise<MermaidApi> | undefined
let serial: Promise<unknown> = Promise.resolve()
let appliedConfiguration: string | undefined

/**
 * Load the pinned Mermaid library once. The module stays a dynamic import so a
 * page that never previews a diagram does not parse the chunk eagerly.
 * @returns the library's default export.
 */
async function loadMermaid(): Promise<MermaidApi> {
  if (loaded === undefined) {
    // The official prebuilt ESM bundle carries its own dependency chunks.
    // Bundling the bare `mermaid` entry instead makes the upstream bundler's
    // CommonJS interop rename d3-dsv's `csvParse` to `csvParse$1` while
    // d3-fetch still references the bare name, which fails at import time with
    // "csvParse is not defined".
    loaded = import('mermaid/dist/mermaid.esm.min.mjs').then(module => module.default as unknown as MermaidApi)
  }
  return loaded
}

/**
 * Serialize one render behind every earlier render, then release the slot.
 * @param task - the render to run.
 * @returns the task result.
 */
function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = serial.then(task, task)
  serial = run.then(() => undefined, () => undefined)
  return run
}

/** Random DOM-safe suffix; Mermaid only needs its temporary node id to be unique. */
function uniqueId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

/**
 * Build the Mermaid site configuration for one settings snapshot.
 * @param settings - the diagram settings in force.
 * @returns the configuration passed to `initialize`, keyed for change detection.
 */
function mermaidConfiguration(settings: DiagramSettings): Record<string, unknown> {
  const resolved = resolveDiagramTheme(settings, readDshThemeTokens())
  const configuration: Record<string, unknown> = {
    startOnLoad: false,
    securityLevel: 'strict',
    theme: resolved.theme,
    darkMode: resolved.darkMode,
    fontFamily: 'inherit',
    fontSize: settings.fontSize,
    // HTML labels inside foreignObject are the standard Mermaid renderer
    // behaviour (GitHub, Mermaid Live, editors). The preview injects the SVG
    // into the page DOM rather than rasterizing strict XML, and
    // `securityLevel: 'strict'` sanitizes label markup with DOMPurify.
    htmlLabels: true,
    layout: settings.layout,
    look: settings.look,
    flowchart: {
      // The preview sizes the rendered SVG itself from its viewBox.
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

/**
 * Render one Mermaid source into self-contained SVG.
 * @param source - the diagram source.
 * @param settings - the settings in force for this render.
 * @returns the rendered SVG document text.
 * @throws {MermaidRenderError} when Mermaid rejects the source or emits no SVG.
 */
export async function renderMermaid(source: string, settings: DiagramSettings): Promise<string> {
  const text = source.trim()
  if (text.length === 0) throw new MermaidRenderError('the diagram source is empty')
  const api = await loadMermaid()
  const configuration = mermaidConfiguration(settings)
  const configurationKey = JSON.stringify(configuration)
  return enqueue(async () => {
    try {
      if (appliedConfiguration !== configurationKey) {
        api.initialize(configuration)
        appliedConfiguration = configurationKey
      }
      const { svg } = await api.render(`dsh-mermaid-${uniqueId()}`, text)
      if (!/<svg[\s>]/iu.test(svg)) throw new MermaidRenderError('mermaid produced no SVG document')
      return svg
    } catch (error: unknown) {
      if (error instanceof MermaidRenderError) throw error
      throw new MermaidRenderError(mermaidMessage(error), { cause: error })
    }
  })
}

/**
 * Reduce one Mermaid rejection to a single readable line.
 * @param error - the rejection from Mermaid.
 * @returns the first line of its message, or a generic reason.
 */
function mermaidMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error)
  const line = message.split('\n').map(part => part.trim()).find(part => part.length > 0)
  return line === undefined ? 'mermaid could not render the diagram source' : line
}
