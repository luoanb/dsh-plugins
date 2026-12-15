import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_DIAGRAM_SETTINGS } from '../src/config.ts'
import {
  getDiagramSettings, setDiagramSettings, settingsFromSynced, subscribeDiagramSettings,
} from '../src/client/settings.ts'
import type { BrowserDiagramSettings } from '../src/config.ts'

beforeEach(() => {
  setDiagramSettings(DEFAULT_DIAGRAM_SETTINGS)
})

describe('diagram settings store', () => {
  it('merges an update and notifies subscribers once', () => {
    const listener = vi.fn()
    const dispose = subscribeDiagramSettings(listener)
    setDiagramSettings({ layout: 'elk', fontSize: 18 })
    expect(getDiagramSettings()).toMatchObject({ layout: 'elk', fontSize: 18, theme: 'auto' })
    expect(listener).toHaveBeenCalledTimes(1)
    setDiagramSettings({ layout: 'elk' })
    expect(listener).toHaveBeenCalledTimes(1)
    dispose()
    setDiagramSettings({ nodeSpacing: 30 })
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('reads values from synced config fields and ignores absent ones', () => {
    const field = <T>(value: T | undefined) => ({
      get: () => value,
      subscribe: () => () => {},
    })
    const config = {
      theme: field('neutral'),
      layout: undefined,
      fontSize: field(20),
    } as unknown as BrowserDiagramSettings
    expect(settingsFromSynced(config)).toEqual({ theme: 'neutral', fontSize: 20 })
    expect(settingsFromSynced(undefined)).toEqual({})
  })
})
