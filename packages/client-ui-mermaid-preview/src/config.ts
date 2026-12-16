/**
 * Diagram rendering settings shared by the Host schema, the browser plugin, and
 * the renderer. Host-synced fields are volatile: edits reach an open page
 * without restarting the Host.
 */

import type { Volatile } from '@deepseek-ai/cordis'
import type { DiagramSettings } from '@luoanb/dsh-mermaid-shared'

export {
  DEFAULT_DIAGRAM_SETTINGS, DIAGRAM_CURVES, DIAGRAM_LAYOUTS, DIAGRAM_LOOKS, DIAGRAM_THEME_MODES,
  type DiagramCurve, type DiagramLayout, type DiagramLook, type DiagramSettings, type DiagramThemeMode,
} from '@luoanb/dsh-mermaid-shared'

/** Host-synced plugin configuration; every field is a volatile ref on the Host side. */
export interface MermaidPreviewConfig {
  readonly theme: Volatile<DiagramSettings['theme']>
  readonly layout: Volatile<DiagramSettings['layout']>
  readonly look: Volatile<DiagramSettings['look']>
  readonly fontSize: Volatile<DiagramSettings['fontSize']>
  readonly nodeSpacing: Volatile<DiagramSettings['nodeSpacing']>
  readonly rankSpacing: Volatile<DiagramSettings['rankSpacing']>
  readonly padding: Volatile<DiagramSettings['padding']>
  readonly curve: Volatile<DiagramSettings['curve']>
  readonly wrappingWidth: Volatile<DiagramSettings['wrappingWidth']>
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
