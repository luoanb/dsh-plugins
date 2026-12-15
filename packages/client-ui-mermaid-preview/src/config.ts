/**
 * Diagram rendering settings shared by the Host schema, the browser plugin, and
 * the renderer. Host-synced fields are volatile: edits reach an open page
 * without restarting the Host.
 */

import type { Volatile } from '@deepseek-ai/cordis'

/** Diagram themes the plugin accepts; `auto` follows the DSH palette. */
export const DIAGRAM_THEME_MODES = ['auto', 'default', 'neutral', 'dark', 'forest'] as const
export type DiagramThemeMode = (typeof DIAGRAM_THEME_MODES)[number]

/** Layout engines accepted by the plugin; `elk*` need the ELK layout loaders. */
export const DIAGRAM_LAYOUTS = [
  'dagre', 'elk', 'elk.stress', 'elk.force', 'elk.mrtree', 'elk.sporeOverlap', 'cose-bilkent', 'swimlane',
] as const
export type DiagramLayout = (typeof DIAGRAM_LAYOUTS)[number]

/** Diagram styles Mermaid 11 understands. */
export const DIAGRAM_LOOKS = ['classic', 'handDrawn'] as const
export type DiagramLook = (typeof DIAGRAM_LOOKS)[number]

/** Flowchart edge curves accepted by the plugin. */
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

/** Settings in force before any Host configuration arrives. */
export const DEFAULT_DIAGRAM_SETTINGS: DiagramSettings = Object.freeze({
  theme: 'auto',
  layout: 'dagre',
  look: 'classic',
  fontSize: 16,
  nodeSpacing: 50,
  rankSpacing: 50,
  padding: 15,
  curve: 'basis',
  wrappingWidth: 200,
})

/** Host-synced plugin configuration; every field is a volatile ref on the Host side. */
export interface MermaidPreviewConfig {
  readonly theme: Volatile<DiagramThemeMode>
  readonly layout: Volatile<DiagramLayout>
  readonly look: Volatile<DiagramLook>
  readonly fontSize: Volatile<number>
  readonly nodeSpacing: Volatile<number>
  readonly rankSpacing: Volatile<number>
  readonly padding: Volatile<number>
  readonly curve: Volatile<DiagramCurve>
  readonly wrappingWidth: Volatile<number>
}

/** One synced field a browser activation receives: read the value and observe updates. */
export interface SyncedSettingField<T> {
  get(): T | undefined
  subscribe(listener: () => void): () => void
}

/** Browser-facing view of {@link MermaidPreviewConfig}: one ref per field. */
export type BrowserDiagramSettings = {
  readonly [K in keyof DiagramSettings]?: SyncedSettingField<DiagramSettings[K]>
}
