/** Live diagram settings shared by the browser plugin and its diagram views. */

import {
  DEFAULT_DIAGRAM_SETTINGS, type BrowserDiagramSettings, type DiagramSettings,
} from '../config.ts'

let current: DiagramSettings = DEFAULT_DIAGRAM_SETTINGS
const listeners = new Set<() => void>()

function sameSettings(left: DiagramSettings, right: DiagramSettings): boolean {
  return (Object.keys(DEFAULT_DIAGRAM_SETTINGS) as (keyof DiagramSettings)[])
    .every(key => left[key] === right[key])
}

/**
 * Read the settings currently in force.
 * @returns a stable object until a change is published.
 */
export function getDiagramSettings(): DiagramSettings {
  return current
}

/**
 * Observe settings changes.
 * @param listener - change callback.
 * @returns its disposer.
 */
export function subscribeDiagramSettings(listener: () => void): () => void {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

/**
 * Merge one update and notify subscribers only when a value changed.
 * @param next - changed settings fields.
 */
export function setDiagramSettings(next: Partial<DiagramSettings>): void {
  const merged: DiagramSettings = { ...current, ...next }
  if (sameSettings(current, merged)) return
  current = Object.freeze(merged)
  for (const listener of [...listeners]) listener()
}

/**
 * Read the current values from the browser's synced config fields.
 * @param config - Host-synced field refs handed to the plugin activation.
 * @returns the fields that currently carry a value.
 */
export function settingsFromSynced(config: BrowserDiagramSettings | undefined): Partial<DiagramSettings> {
  if (config === undefined) return {}
  const result: Record<string, unknown> = {}
  for (const key of Object.keys(DEFAULT_DIAGRAM_SETTINGS) as (keyof DiagramSettings)[]) {
    const value = config[key]?.get()
    if (value !== undefined) result[key] = value
  }
  return result as unknown as Partial<DiagramSettings>
}
