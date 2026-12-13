/** Zooming image viewer contributed through the optional `imageViewer` service. */

import { createElement } from 'react'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type { Context } from '@deepseek-ai/cordis'
import { ZoomLightbox, type ZoomLightboxProps } from './ZoomLightbox.tsx'
import { de, en, es, fr, ja, ko, pt, ru, zh } from './locales.ts'

/** Required browser services: copy for the zoom-control labels. */
export const inject = ['locale']

/** Viewer face the harness consumes when present; absent keeps the default lightbox. */
export interface ImageViewerFace {
  readonly Lightbox: (props: ZoomLightboxProps) => ReturnType<typeof ZoomLightbox>
}

declare module '@deepseek-ai/cordis' {
  interface Context {
    /** Optional zooming image viewer; the attachment gallery uses it when registered. */
    imageViewer?: ImageViewerFace
  }
}

/** Stable Cordis plugin name. */
export const name = 'client-ui-image-zoom'

/**
 * Provide the zooming lightbox so clicking a message image opens it with
 * wheel/pinch zoom, drag panning, and keyboard controls.
 * @param ctx - client root context.
 */
export function apply(ctx: Context): void {
  ctx.effect(() => ctx.locale.register('imageZoom', { zh, en, ja, ko, de, fr, es, pt, ru }), 'client-ui-image-zoom: dictionaries')
  const t = ctx.locale.bind('imageZoom')
  const Lightbox = (props: ZoomLightboxProps) => createElement(ZoomLightbox, {
    ...props,
    labels: { ...props.labels, zoomIn: t('zoomIn'), zoomOut: t('zoomOut'), fit: t('fit') },
  })
  ctx.effect(() => ctx.reflect.provide('imageViewer', { Lightbox }), 'client-ui-image-zoom: image viewer')
}
