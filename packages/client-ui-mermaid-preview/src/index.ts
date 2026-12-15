/**
 * Mermaid preview registration, node half. The Host schema is the plugin's
 * synced settings surface: every field is volatile, so edits reach an open
 * page without restarting the Host. The browser half owns the page through
 * exports["./client"], discovered from the package.json dsh.client declaration.
 */

import type { Context } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
import {
  DIAGRAM_CURVES, DIAGRAM_LAYOUTS, DIAGRAM_LOOKS, DIAGRAM_THEME_MODES,
  type DiagramSettings, type MermaidPreviewConfig,
} from './config.ts'

/** Host-synced plugin configuration. */
export type Config = MermaidPreviewConfig

/** Validated settings schema; the Loader validates and projects every field to the browser. */
export const Config: z<Partial<DiagramSettings>, MermaidPreviewConfig> = z.object({
  theme: z.union([...DIAGRAM_THEME_MODES] as const).default('auto').volatile(),
  layout: z.union([...DIAGRAM_LAYOUTS] as const).default('dagre').volatile(),
  look: z.union([...DIAGRAM_LOOKS] as const).default('classic').volatile(),
  fontSize: z.number().min(10).max(48).default(16).volatile(),
  nodeSpacing: z.number().min(10).max(200).default(50).volatile(),
  rankSpacing: z.number().min(10).max(200).default(50).volatile(),
  padding: z.number().min(4).max(80).default(15).volatile(),
  curve: z.union([...DIAGRAM_CURVES] as const).default('basis').volatile(),
  wrappingWidth: z.number().min(60).max(1000).default(200).volatile(),
})

/** Host plugin body — no host-side behavior for this client-only surface plugin. */
export function apply(_ctx: Context, _config: Config): void {}
