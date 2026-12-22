/**
 * Chat fence layer: draw ```mermaid and ```mmd fences in assistant Markdown
 * with the same renderer and live settings as the document preview. While a
 * message streams, the shared code block remains so a partial fence never
 * flashes a parse error.
 */

import type { ReactNode } from 'react'
import type { HocShare, PropsLocale, PropsRuntime, SlotMap } from '@deepseek-ai/dsh-client-ui-slots/client'
import type {} from '@deepseek-ai/dsh-client-ui-chat/client'
import { MermaidView, type MermaidViewLabels } from './MermaidView.tsx'

/** Props of the Chat fence layer: the fence, the inner code block, and localized copy. */
export type ChatMermaidFenceProps = PropsRuntime<'conversation.chat.markdown.fence'>
  & HocShare<SlotMap['conversation.chat.markdown.fence']>
  & PropsLocale<'mermaidPreview'>

/**
 * Render a settled mermaid or mmd fence as a diagram; a streaming or empty
 * fence keeps the plain code block.
 * @param props - fence source, streaming flag, fallback code block, and copy.
 * @returns the diagram or the inner code block.
 */
export function ChatMermaidFence({ code, streaming, children, t }: ChatMermaidFenceProps): ReactNode {
  if (streaming || code.trim().length === 0) return children
  const labels: MermaidViewLabels = {
    loading: t('diagram.loading'),
    failed: t('diagram.failed'),
    zoomIn: t('zoom.in'),
    zoomOut: t('zoom.out'),
    fit: t('zoom.fit'),
    viewport: t('diagram.viewport'),
    fullscreen: t('diagram.fullscreen'),
    close: t('diagram.close'),
  }
  return <MermaidView source={code} labels={labels} variant="inline" />
}
