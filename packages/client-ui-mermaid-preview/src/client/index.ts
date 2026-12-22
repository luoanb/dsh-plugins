/**
 * Browser half: two document preview implementations.
 *
 * The standalone one owns whole Mermaid sources (`*.mmd`, `*.mermaid`); the
 * Markdown one keeps the shipped Markdown body for every fence except
 * ```mermaid, which it draws as a diagram. Both register metadata in
 * `ctx.documentPreviews` and their body in the keyed
 * `sidebar.right.tab.document` seat, so the file panel keeps owning tabs,
 * loading, and the viewer menu.
 */

import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-ui-chat/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-plugin-manager/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar-documentpreview/client'
import type {} from '@deepseek-ai/dsh-client-ui-slots/client'
import { DEFAULT_DIAGRAM_SETTINGS, type BrowserDiagramSettings } from '../config.ts'
import { MermaidConfigPage } from './ConfigPage.tsx'
import { ChatMermaidFence } from './ChatMermaidFence.tsx'
import { MarkdownDocumentBody } from './MarkdownDocumentBody.tsx'
import { MermaidDocumentBody } from './MermaidDocumentBody.tsx'
import { MARKDOWN_FILE_SUFFIXES, MERMAID_FENCE_LANGUAGES, MERMAID_FILE_SUFFIXES } from './fence.ts'
import { de, en, es, fr, ja, ko, pt, ru, zh, type MermaidPreviewKey } from './locales.ts'
import { setDiagramSettings, settingsFromSynced } from './settings.ts'

export type { MermaidPreviewKey } from './locales.ts'

/** Dictionary namespace owned by this plugin. */
export const NS = 'mermaidPreview'

/** Implementation id of the standalone Mermaid source preview. */
export const MERMAID_FILE_ID = '@luoanb/dsh-client-ui-mermaid-preview/diagram'

/** Implementation id of the Markdown preview that draws Mermaid fences. */
export const MARKDOWN_ID = '@luoanb/dsh-client-ui-mermaid-preview/markdown'

/** Implementation id of the Chat Markdown fence layers that draw Mermaid diagrams. */
export const CHAT_FENCE_ID = '@luoanb/dsh-client-ui-mermaid-preview/chat/mermaid-fence'

/** Bundle that declares this plugin's row in its patch. */
export const BUNDLE_NAME = '@luoanb/dsh-bundle'

/** Row id this plugin's bundle patch declares. */
export const ROW_ID = 'luoanb-client-ui-mermaid-preview'

/** Key the Plugins page addresses this row's configuration form by. */
export const ROW_CONFIG_KEY = `${BUNDLE_NAME}#${ROW_ID}`

/** Required browser services: the preview registry, the slot registry, and copy. */
export const inject = ['documentPreviews', 'slots', 'locale']

/**
 * Register both preview implementations and their dictionaries.
 * @param ctx - the browser plugin context carrying the preview and slot registries.
 * @param config - the Host-synced volatile settings fields; absent values keep defaults.
 */
export function apply(ctx: Context, config?: BrowserDiagramSettings): void {
  ctx.effect(
    () => ctx.locale.register(NS, { zh, en, ja, ko, de, fr, es, pt, ru }),
    'mermaid-preview: dictionaries',
  )
  const t = ctx.locale.bind(NS)

  ctx.effect(() => ctx.documentPreviews.register({
    id: MERMAID_FILE_ID,
    extensions: [...MERMAID_FILE_SUFFIXES],
    priority: 'extension',
    title: () => t('title.diagram'),
    loading: 'text-pages',
  }), 'mermaid-preview: diagram metadata')
  ctx.effect(() => ctx.slots.inject('sidebar.right.tab.document', () => ctx.slots.register(
    { name: 'sidebar.right.tab.document', key: MERMAID_FILE_ID, locale: NS },
    MermaidDocumentBody,
  )), 'mermaid-preview: diagram body')

  // An external implementation outranks the builtin Markdown body, so this one is
  // what a Markdown file opens with; the builtin stays selectable in the viewer menu.
  ctx.effect(() => ctx.documentPreviews.register({
    id: MARKDOWN_ID,
    extensions: [...MARKDOWN_FILE_SUFFIXES],
    priority: 'extension',
    title: () => t('title.markdown'),
    loading: 'text-pages',
    wrap: false,
  }), 'mermaid-preview: markdown metadata')
  ctx.effect(() => ctx.slots.inject('sidebar.right.tab.document', () => ctx.slots.register(
    { name: 'sidebar.right.tab.document', key: MARKDOWN_ID, locale: NS },
    MarkdownDocumentBody,
  )), 'mermaid-preview: markdown body')

  // The Plugins page lists a row's configuration only when the row registers a
  // `plugins.row.config` page; a Host Config schema alone never adds an entry.
  ctx.effect(() => ctx.slots.inject('plugins.row.config', () => ctx.slots.register(
    { name: 'plugins.row.config', key: ROW_CONFIG_KEY, locale: NS },
    MermaidConfigPage,
  )), 'mermaid-preview: row config page')

  // Each language-keyed Chat fence layer shares the document preview's renderer,
  // live settings and labels. The layer keeps the inner code block while the
  // message streams and swaps in the diagram once the fence is final.
  for (const lang of MERMAID_FENCE_LANGUAGES) {
    ctx.effect(() => ctx.slots.inject('conversation.chat.markdown.fence', () => ctx.slots.register({
      name: 'conversation.chat.markdown.fence', key: lang, id: CHAT_FENCE_ID, locale: NS,
    }, ChatMermaidFence)), `mermaid-preview: chat ${lang} fence`)
  }

  ctx.effect(() => {
    const update = (): void => { setDiagramSettings(settingsFromSynced(config)) }
    update()
    const disposers: (() => void)[] = []
    if (config !== undefined) {
      for (const key of Object.keys(DEFAULT_DIAGRAM_SETTINGS) as (keyof typeof DEFAULT_DIAGRAM_SETTINGS)[]) {
        const field = config[key]
        if (field !== undefined && typeof field.subscribe === 'function') disposers.push(field.subscribe(update))
      }
    }
    return () => {
      for (const dispose of disposers) dispose()
      setDiagramSettings(DEFAULT_DIAGRAM_SETTINGS)
    }
  }, 'mermaid-preview: synced settings')
}
