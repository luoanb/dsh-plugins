import { describe, expect, it } from 'vitest'
import {
  fileNameOf, isMarkdownPath, isMermaidFence, isMermaidSourcePath, suffixOf,
} from '../src/client/fence.ts'
import { splitFrontmatter } from '../src/client/frontmatter.ts'
import { directoryOf, isAbsolutePath, markdownImageUrl } from '../src/client/paths.ts'
import { isDarkColor } from '../src/client/mermaid.ts'

describe('fence classification', () => {
  it('recognizes Mermaid fence languages case-insensitively', () => {
    expect(isMermaidFence('mermaid')).toBe(true)
    expect(isMermaidFence('MERMAID')).toBe(true)
    expect(isMermaidFence('mmd')).toBe(true)
    expect(isMermaidFence('markdown')).toBe(false)
    expect(isMermaidFence('')).toBe(false)
  })

  it('recognizes standalone Mermaid source paths', () => {
    expect(isMermaidSourcePath('docs/flow.mmd')).toBe(true)
    expect(isMermaidSourcePath('C:\\work\\flow.MERMAID')).toBe(true)
    expect(isMermaidSourcePath('docs/readme.md')).toBe(false)
    expect(isMermaidSourcePath('docs/no-suffix')).toBe(false)
  })

  it('recognizes Markdown paths the body previews', () => {
    expect(isMarkdownPath('a/readme.md')).toBe(true)
    expect(isMarkdownPath('a/readme.mkd')).toBe(true)
    expect(isMarkdownPath('a/readme.txt')).toBe(false)
  })

  it('reads file names without query or fragment', () => {
    expect(fileNameOf('/p/flow.mmd?raw=1#top')).toBe('flow.mmd')
    expect(fileNameOf('C:\\p\\flow.mmd')).toBe('flow.mmd')
    expect(suffixOf('/p/flow.mmd?x')).toBe('mmd')
    expect(suffixOf('/p/.hidden')).toBe('')
  })
})

describe('frontmatter split', () => {
  it('separates a leading YAML block from the body', () => {
    expect(splitFrontmatter('---\ntitle: x\n---\nbody')).toEqual({ source: 'title: x', body: 'body' })
  })

  it('accepts an empty block and a dotted terminator', () => {
    expect(splitFrontmatter('---\n---\nbody')).toEqual({ source: '', body: 'body' })
    expect(splitFrontmatter('---\na: 1\n...\nbody')).toEqual({ source: 'a: 1', body: 'body' })
  })

  it('leaves an unterminated block alone', () => {
    expect(splitFrontmatter('---\na: 1\n')).toBeUndefined()
    expect(splitFrontmatter('# title')).toBeUndefined()
  })
})

describe('markdown image destinations', () => {
  const base = 'http://127.0.0.1:57241/'

  it('resolves a relative destination beside the previewed file', () => {
    const url = markdownImageUrl(base, 'E:\\ws\\doc\\readme.md', 'img/a.png')
    expect(url).toBe(`http://127.0.0.1:57241/api/file?path=${encodeURIComponent('E:\\ws\\doc\\img/a.png')}`)
  })

  it('keeps absolute file paths and drops queries', () => {
    const url = markdownImageUrl(base, undefined, 'E:/ws/a.png?x=1#y')
    expect(url).toContain(encodeURIComponent('E:/ws/a.png'))
    expect(url).not.toContain('x=1')
  })

  it('ignores remote destinations and unusable bases', () => {
    expect(markdownImageUrl(base, undefined, 'https://example.com/a.png')).toBeUndefined()
    expect(markdownImageUrl(base, undefined, 'data:image/png;base64,AA')).toBeUndefined()
    expect(markdownImageUrl('file:///tmp/', 'E:\\a.md', 'a.png')).toBeUndefined()
  })

  it('decodes escapes and rejects malformed ones or unknown relative documents', () => {
    expect(markdownImageUrl(base, 'E:\\a.md', 'img/a%20b.png'))
      .toContain(encodeURIComponent('E:\\img/a b.png'))
    expect(markdownImageUrl(base, 'E:\\a.md', 'img/%E0%A4%A.png')).toBeUndefined()
    expect(markdownImageUrl(base, undefined, 'img/a.png')).toBeUndefined()
  })
})

describe('path helpers', () => {
  it('reads the directory part with its separator', () => {
    expect(directoryOf('E:\\ws\\doc\\readme.md')).toBe('E:\\ws\\doc\\')
    expect(directoryOf('/ws/doc/readme.md')).toBe('/ws/doc/')
    expect(directoryOf('readme.md')).toBe('')
  })

  it('classifies absolute paths', () => {
    expect(isAbsolutePath('E:\\a.md')).toBe(true)
    expect(isAbsolutePath('/ws/a.md')).toBe(true)
    expect(isAbsolutePath('relative/a.md')).toBe(false)
  })
})

describe('surface luminance', () => {
  it('classifies rgb colours by perceived luminance', () => {
    expect(isDarkColor('rgb(18, 18, 20)')).toBe(true)
    expect(isDarkColor('rgba(255, 255, 255, 0.9)')).toBe(false)
    expect(isDarkColor('transparent')).toBeUndefined()
  })
})
