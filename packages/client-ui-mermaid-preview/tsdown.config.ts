import { clientBundle } from '../../tools/client-build.ts'

const bundler = clientBundle(import.meta.dirname, ['lib/types/index.js'])

/**
 * Inline mermaid's dynamic chunk into the entry file. The page module table
 * materializes the entry and `require.async` chunks only, so a sibling chunk a
 * dynamic import reaches with a synchronous `require` would never load.
 */
export default (inline: Parameters<typeof bundler>[0]) => bundler(inline).map((config) => {
  if (config.name?.endsWith('/client') !== true) return config
  const outputOptions = Array.isArray(config.outputOptions)
    ? config.outputOptions[0] ?? {}
    : config.outputOptions ?? {}
  return { ...config, outputOptions: { ...outputOptions, inlineDynamicImports: true } }
})
