import { afterEach, describe, expect, it, vi } from 'vitest'
import { apply, name } from '../src/index.ts'

describe('hello plugin', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('publishes the Loader entry id used by the bundle patch', () => {
    expect(name).toBe('luoanb-hello-plugin')
  })

  it('logs a visible mount marker', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    apply()
    expect(log).toHaveBeenCalledWith('[luoanb-hello] plugin loaded')
  })
})
