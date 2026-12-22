/** Whole-file Mermaid source preview: one `.mmd`/`.mermaid` document rendered as a diagram. */

import type { ReactNode } from 'react'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots/client'
import type { DocumentPreviewProps } from '@deepseek-ai/dsh-client-ui-sidebar-documentpreview/client'
import { MermaidView } from './MermaidView.tsx'
import css from './MermaidDocumentBody.module.css'

/** Standard document inputs and this implementation's locale. */
export type MermaidDocumentBodyProps = DocumentPreviewProps & PropsLocale<'mermaidPreview'>

/**
 * Render one accumulated Mermaid source; EOF completes a diagram the owner is still loading.
 * @param props - owner-loaded contents and localized status copy.
 * @returns the diagram, or nothing for a non-text delivery.
 */
export function MermaidDocumentBody({ content, t }: MermaidDocumentBodyProps): ReactNode {
  if (content.kind !== 'text') return null
  return (
    <div className={css.document} data-document-mermaid="">
      <MermaidView
        source={content.text}
        variant="document"
        labels={{
          loading: t('diagram.loading'),
          failed: t('diagram.failed'),
          zoomIn: t('zoom.in'),
          zoomOut: t('zoom.out'),
          fit: t('zoom.fit'),
          viewport: t('diagram.viewport'),
          fullscreen: t('diagram.fullscreen'),
          close: t('diagram.close'),
        }}
      />
    </div>
  )
}
