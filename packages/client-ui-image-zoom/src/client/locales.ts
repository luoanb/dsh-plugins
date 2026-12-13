/** Zoom-control strings, owned by this plugin. */

import type {} from '@deepseek-ai/dsh-client-ui-slots/client'

/** Locale namespace this plugin registers. */
export const NS = 'imageZoom'

/** Message keys of this namespace. */
export type ImageZoomLocaleKey = 'zoomIn' | 'zoomOut' | 'fit'

/** One dictionary of this namespace. */
export type ImageZoomLocale = Record<ImageZoomLocaleKey, string>

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface LocaleNamespaceMap {
    /** Zoom-control labels of the image viewer. */
    imageZoom: ImageZoomLocaleKey
  }
}

/** English strings. */
export const en: ImageZoomLocale = {
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  fit: 'Fit to window',
}

/** Chinese strings. */
export const zh: ImageZoomLocale = {
  zoomIn: '放大',
  zoomOut: '缩小',
  fit: '适应窗口',
}

/** Japanese strings. */
export const ja: ImageZoomLocale = {
  zoomIn: '拡大',
  zoomOut: '縮小',
  fit: 'ウィンドウに合わせる',
}

/** Korean strings. */
export const ko: ImageZoomLocale = {
  zoomIn: '확대',
  zoomOut: '축소',
  fit: '창에 맞추기',
}

/** German strings. */
export const de: ImageZoomLocale = {
  zoomIn: 'Vergrößern',
  zoomOut: 'Verkleinern',
  fit: 'An Fenster anpassen',
}

/** French strings. */
export const fr: ImageZoomLocale = {
  zoomIn: 'Zoom avant',
  zoomOut: 'Zoom arrière',
  fit: 'Ajuster à la fenêtre',
}

/** Spanish strings. */
export const es: ImageZoomLocale = {
  zoomIn: 'Acercar',
  zoomOut: 'Alejar',
  fit: 'Ajustar a la ventana',
}

/** Portuguese strings. */
export const pt: ImageZoomLocale = {
  zoomIn: 'Ampliar',
  zoomOut: 'Reduzir',
  fit: 'Ajustar à janela',
}

/** Russian strings. */
export const ru: ImageZoomLocale = {
  zoomIn: 'Увеличить',
  zoomOut: 'Уменьшить',
  fit: 'По размеру окна',
}
