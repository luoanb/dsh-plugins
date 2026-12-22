/**
 * Markdown preview with Mermaid fence rendering. Every other fence keeps the
 * shared code and math blocks, so a document renders exactly as the builtin
 * preview would apart from ```mermaid blocks.
 */

import { useCallback, useMemo } from 'react'
import type { ReactNode } from 'react'
import {
  FenceCodeBlock, FenceMathBlock, MarkdownDelegateProvider, MarkdownText,
} from '@deepseek-ai/dsh-client-ui-primitives/client'
import type {
  MarkdownCodeLabels, MarkdownDelegateFenceInfo, MarkdownLabels, MarkdownPathImages,
} from '@deepseek-ai/dsh-client-ui-primitives/client'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots/client'
import type { DocumentPreviewProps } from '@deepseek-ai/dsh-client-ui-sidebar-documentpreview/client'
import { isMermaidFence } from './fence.ts'
import { splitFrontmatter } from './frontmatter.ts'
import { markdownImageUrl } from './paths.ts'
import { MermaidView } from './MermaidView.tsx'
import css from './MarkdownDocumentBody.module.css'

/** Standard document inputs and this implementation's locale. */
export type MarkdownDocumentBodyProps = DocumentPreviewProps & PropsLocale<'mermaidPreview'>

/**
 * Render one accumulated Markdown document, drawing its Mermaid fences as diagrams.
 * @param props - owner-loaded contents, the file resource, and localized copy.
 * @returns the document body, or nothing for a non-text delivery.
 */
export function MarkdownDocumentBody({
  content, resourceAddress, useResource, t,
}: MarkdownDocumentBodyProps): ReactNode {
  const absolutePath = useResource<'file'>(resourceAddress).value?.absolutePath
  const text = content.kind === 'text' ? content.text : ''
  const streaming = content.kind === 'text' ? !content.eof : false
  const split = useMemo(() => splitFrontmatter(text), [text])
  const codeLabels = useMemo<MarkdownCodeLabels>(() => ({
    copyLabel: t('code.copy'),
    copiedLabel: t('code.copied'),
    toolbarLabels: {
      codeLabel: t('codeBlock.title'),
      wrapLabel: t('codeBlock.wrap'),
      unwrapLabel: t('codeBlock.unwrap'),
    },
  }), [t])
  const labels = useMemo<MarkdownLabels>(() => ({ code: codeLabels, footnotes: t('footnotes') }), [codeLabels, t])
  const diagramLabels = useMemo(
    () => ({
      loading: t('diagram.loading'),
      failed: t('diagram.failed'),
      zoomIn: t('zoom.in'),
      zoomOut: t('zoom.out'),
      fit: t('zoom.fit'),
      viewport: t('diagram.viewport'),
      fullscreen: t('diagram.fullscreen'),
      close: t('diagram.close'),
    }),
    [t],
  )
  const pathImages = useMemo<MarkdownPathImages>(() => ({
    resolve: value => markdownImageUrl(document.baseURI, absolutePath, value),
  }), [absolutePath])
  const renderCode = useCallback((fence: MarkdownDelegateFenceInfo): ReactNode => {
    // A fence still growing has no final body; keeping the code block avoids flashing
    // parse errors for incomplete diagrams.
    if (isMermaidFence(fence.lang) && !fence.streaming) {
      return <MermaidView source={fence.code} labels={diagramLabels} variant="inline" />
    }
    if (!fence.streaming && fence.lang === 'math') return <FenceMathBlock code={fence.code} />
    return (
      <FenceCodeBlock
        lang={fence.lang}
        code={fence.code}
        streaming={fence.streaming}
        labels={codeLabels}
      />
    )
  }, [codeLabels, diagramLabels])
  if (content.kind !== 'text') return null
  return (
    <div className={css.document} data-document-markdown="">
      {split === undefined ? null : <pre className={css.frontmatter}>{split.source}</pre>}
      <MarkdownDelegateProvider renderCode={renderCode}>
        <MarkdownText text={split?.body ?? text} streaming={streaming} labels={labels} pathImages={pathImages} />
      </MarkdownDelegateProvider>
    </div>
  )
}
