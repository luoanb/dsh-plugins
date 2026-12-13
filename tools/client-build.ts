/**
 * Build-time bridge to the upstream client bundle preset.
 *
 * The upstream repository (the DeepSeek Harness fork next to this project) owns
 * the client module protocol; this adapter is the single place that knows where
 * that checkout lives. It copies no upstream source: when the preset is published
 * as its own package, only this file changes.
 */

/** Absolute path of the upstream checkout; override with `DSH_UPSTREAM`. */
export const upstreamRoot = process.env.DSH_UPSTREAM ?? new URL('../../deepseek-harness', import.meta.url).pathname

/**
 * The upstream client bundle preset: emits the `window.__ModuleLoader__.load`
 * factory artifact with the shared module table, CSS, chunks and assets.
 */
export { clientBundle } from '../../deepseek-harness/packages/client/tsdown.client.ts'
