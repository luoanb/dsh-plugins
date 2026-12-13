import { describe, expect, it } from 'vitest'
import { nextViewer } from '../src/client/policy.ts'

describe('nextViewer', () => {
  it('cycles two or three viewers in display order, wrapping past the last', () => {
    expect(nextViewer(['a', 'b'], 'a')).toBe('b')
    expect(nextViewer(['a', 'b'], 'b')).toBe('a')
    expect(nextViewer(['a', 'b', 'c'], 'c')).toBe('a')
  })

  it('keeps the menu for a single viewer or a longer list', () => {
    expect(nextViewer(['a'], 'a')).toBeUndefined()
    expect(nextViewer(['a', 'b', 'c', 'd'], 'a')).toBeUndefined()
  })

  it('starts at the first viewer when the shown id is absent', () => {
    expect(nextViewer(['a', 'b'], undefined)).toBe('a')
  })
})
