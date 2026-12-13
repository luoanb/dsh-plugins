/** Viewer-cycle policy contributed through the optional `documentViewerCycle` service. */

import type { Context } from '@deepseek-ai/cordis'
import { nextViewer } from './policy.ts'

/** Policy face the document preview consumes when present. */
export interface DocumentViewerCycleFace {
  /**
   * Select the viewer one click shows.
   * @param candidates - viewer ids the file offers, in display order.
   * @param selectedId - the viewer the tab shows.
   * @returns the id the click selects, or undefined to open the viewer menu.
   */
  next(candidates: readonly string[], selectedId: string | undefined): string | undefined
}

declare module '@deepseek-ai/cordis' {
  interface Context {
    /** Optional viewer-cycle policy; absent keeps the click on the viewer menu. */
    documentViewerCycle?: DocumentViewerCycleFace
  }
}

/** Stable Cordis plugin name. */
export const name = 'client-ui-document-cycle'

/**
 * Provide the viewer-cycle policy so a two- or three-viewer file switches on
 * the toolbar click instead of opening the menu.
 * @param ctx - client root context.
 */
export function apply(ctx: Context): void {
  ctx.effect(() => ctx.reflect.provide('documentViewerCycle', { next: nextViewer }), 'client-ui-document-cycle: viewer cycle')
}
