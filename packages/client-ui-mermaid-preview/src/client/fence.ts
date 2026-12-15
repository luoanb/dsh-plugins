/** Fence and file-type classification behind the Mermaid document previews. */

/** Fence language words that carry Mermaid source. */
export const MERMAID_FENCE_LANGUAGES: readonly string[] = ['mermaid', 'mmd']

/** File suffixes whose whole content is one Mermaid source. */
export const MERMAID_FILE_SUFFIXES: readonly string[] = ['mmd', 'mermaid']

/** File suffixes previewed through the Markdown body, which renders Mermaid fences. */
export const MARKDOWN_FILE_SUFFIXES: readonly string[] = ['md', 'markdown', 'mdown', 'mkd', 'mkdn']

/**
 * Read the last path segment without its query or fragment.
 * @param path - file path or URL.
 * @returns the file name, or the empty string for a trailing separator.
 */
export function fileNameOf(path: string): string {
  const cut = path.search(/[?#]/u)
  const clean = cut === -1 ? path : path.slice(0, cut)
  const parts = clean.split(/[/\\]/u)
  return parts[parts.length - 1] ?? ''
}

/**
 * Read a file path's lowercased suffix without its leading dot.
 * @param path - file path or URL.
 * @returns the suffix, or the empty string when the name has none.
 */
export function suffixOf(path: string): string {
  const name = fileNameOf(path)
  const dot = name.lastIndexOf('.')
  return dot <= 0 ? '' : name.slice(dot + 1).toLowerCase()
}

/**
 * Whether a file path is previewed as a standalone Mermaid source.
 * @param path - the previewed file path.
 * @returns true for the declared Mermaid source suffixes.
 */
export function isMermaidSourcePath(path: string): boolean {
  return MERMAID_FILE_SUFFIXES.includes(suffixOf(path))
}

/**
 * Whether a file path is previewed through the Markdown body.
 * @param path - the previewed file path.
 * @returns true for the declared Markdown suffixes.
 */
export function isMarkdownPath(path: string): boolean {
  return MARKDOWN_FILE_SUFFIXES.includes(suffixOf(path))
}

/**
 * Whether one fence language word carries Mermaid source.
 * @param lang - the fence's language word, already lowercased by the renderer.
 * @returns true for the declared Mermaid fence languages.
 */
export function isMermaidFence(lang: string): boolean {
  return MERMAID_FENCE_LANGUAGES.includes(lang.trim().toLowerCase())
}
