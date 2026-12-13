/** A minimal Cordis plugin: it logs on mount so a running profile shows the layer loaded. */

/** Loader entry id published beside the plugin, matching the bundle patch row. */
export const name = 'luoanb-hello-plugin'

/**
 * Log one line when the row mounts. A probe keeps this on stdout so a boot visibly proves the layer;
 * real plugins inject the host logger service instead.
 * @returns nothing.
 */
export function apply(): void {
  console.log('[luoanb-hello] plugin loaded')
}
