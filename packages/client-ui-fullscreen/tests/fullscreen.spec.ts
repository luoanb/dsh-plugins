import { describe, expect, it, vi } from 'vitest'
import {
  canUseFullscreen,
  enterFullscreen,
  exitFullscreen,
  isDesktopShell,
  isFullscreenActive,
  subscribeFullscreen,
  toggleFullscreen,
  type FullscreenDocument,
} from '../src/client/fullscreen.ts'

/** A document stand-in whose fullscreen state the test controls. */
function fakeDocument(options: { enabled?: boolean; api?: boolean; element?: Element | null } = {}) {
  const listeners = new Set<() => void>()
  const state = { element: options.element ?? null }
  const request = vi.fn(async () => { state.element = {} as Element })
  const exit = vi.fn(async () => { state.element = null })
  const doc = {
    fullscreenEnabled: options.enabled ?? true,
    get fullscreenElement() { return state.element },
    documentElement: options.api === false ? {} : { requestFullscreen: request },
    ...(options.api === false ? {} : { exitFullscreen: exit }),
    addEventListener: vi.fn((_type: 'fullscreenchange', listener: () => void) => { listeners.add(listener) }),
    removeEventListener: vi.fn((_type: 'fullscreenchange', listener: () => void) => { listeners.delete(listener) }),
  }
  return {
    doc: doc as unknown as FullscreenDocument,
    request,
    exit,
    listeners,
    setElement(element: Element | null) { state.element = element },
  }
}

describe('isDesktopShell', () => {
  it('rejects a browser user agent', () => {
    expect(isDesktopShell('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36')).toBe(false)
  })

  it('accepts the Desktop shell token', () => {
    expect(isDesktopShell('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Electron/33.2.0 Safari/537.36')).toBe(true)
  })

  it('treats a missing user agent as a browser', () => {
    expect(isDesktopShell(undefined)).toBe(false)
  })
})

describe('canUseFullscreen', () => {
  it('requires both the flag and the element method', () => {
    expect(canUseFullscreen(fakeDocument().doc)).toBe(true)
    expect(canUseFullscreen(fakeDocument({ enabled: false }).doc)).toBe(false)
    expect(canUseFullscreen(fakeDocument({ api: false }).doc)).toBe(false)
  })
})

describe('toggleFullscreen', () => {
  it('enters fullscreen and reports the settled state', async () => {
    const fake = fakeDocument()
    await expect(toggleFullscreen(fake.doc)).resolves.toBe(true)
    expect(fake.request).toHaveBeenCalledOnce()
    expect(isFullscreenActive(fake.doc)).toBe(true)
  })

  it('leaves fullscreen when already active', async () => {
    const fake = fakeDocument({ element: {} as Element })
    await expect(toggleFullscreen(fake.doc)).resolves.toBe(false)
    expect(fake.exit).toHaveBeenCalledOnce()
  })

  it('absorbs a refused request and keeps the state unchanged', async () => {
    const fake = fakeDocument()
    fake.request.mockRejectedValueOnce(new Error('denied by permissions policy'))
    await expect(enterFullscreen(fake.doc)).resolves.toBe(false)
    expect(isFullscreenActive(fake.doc)).toBe(false)
  })

  it('absorbs a refused exit', async () => {
    const fake = fakeDocument({ element: {} as Element })
    fake.exit.mockRejectedValueOnce(new Error('no fullscreen element'))
    await expect(exitFullscreen(fake.doc)).resolves.toBe(true)
  })
})

describe('subscribeFullscreen', () => {
  it('forwards changes and removes only its own listener', () => {
    const fake = fakeDocument()
    const listener = vi.fn()
    const dispose = subscribeFullscreen(fake.doc, listener)
    expect(fake.listeners.size).toBe(1)
    for (const notify of fake.listeners) notify()
    expect(listener).toHaveBeenCalledOnce()
    dispose()
    expect(fake.listeners.size).toBe(0)
  })
})
