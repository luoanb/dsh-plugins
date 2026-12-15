/** Leading YAML frontmatter split from a Markdown document before rendering. */

/** Frontmatter source between its delimiters and the Markdown body after them. */
export interface FrontmatterSplit {
  readonly source: string
  readonly body: string
}

// Only an opening `---` on the first line (after an optional BOM) counts; the block ends at the
// first closing `---` or `...` line, and the optional group lets an empty block close immediately.
const FRONTMATTER = /^\uFEFF?---[ \t]*\r?\n(?:([\s\S]*?)\r?\n)??(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/u

/**
 * Split a leading YAML frontmatter block from Markdown text without parsing its YAML.
 * @param text - Markdown source; an unterminated block is not frontmatter.
 * @returns frontmatter source and the remaining body, or `undefined` when the text has none.
 */
export function splitFrontmatter(text: string): FrontmatterSplit | undefined {
  const match = FRONTMATTER.exec(text)
  if (match === null) return undefined
  return { source: match[1] ?? '', body: text.slice(match[0].length) }
}
