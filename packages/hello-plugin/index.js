/** A minimal Cordis plugin: it logs on mount so a running profile shows the layer loaded. */

/** Loader entry id used by the bundle patch. */
export const name = 'luoanb-hello-plugin'

/**
 * Log one line when the row mounts.
 * @param {object} ctx - owning plugin context; unused by this probe.
 */
export function apply(ctx) {
  void ctx
  console.log('[luoanb-hello] plugin loaded')
}
