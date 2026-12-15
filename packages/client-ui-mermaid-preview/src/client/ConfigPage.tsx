/** Plugins-page configuration form for the Mermaid preview row. */

import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Button } from '@deepseek-ai/dsh-client-ui-primitives/client'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots/client'
import type { PluginConfigViewProps } from '@deepseek-ai/dsh-client-ui-plugin-manager/client'
import {
  DEFAULT_DIAGRAM_SETTINGS, DIAGRAM_CURVES, DIAGRAM_LAYOUTS, DIAGRAM_LOOKS, DIAGRAM_THEME_MODES,
  type DiagramCurve, type DiagramLayout, type DiagramLook, type DiagramSettings, type DiagramThemeMode,
} from '../config.ts'
import css from './ConfigPage.module.css'

/** Standard config-page props and this plugin's locale. */
export type MermaidConfigPageProps = PluginConfigViewProps & PropsLocale<'mermaidPreview'>

const SETTING_KEYS = Object.keys(DEFAULT_DIAGRAM_SETTINGS) as (keyof DiagramSettings)[]

/** Numeric settings with their input bounds and label keys. */
const NUMBER_FIELDS = [
  ['fontSize', 'config.fontSize', 10, 48],
  ['nodeSpacing', 'config.nodeSpacing', 10, 200],
  ['rankSpacing', 'config.rankSpacing', 10, 200],
  ['padding', 'config.padding', 4, 80],
  ['wrappingWidth', 'config.wrappingWidth', 60, 1000],
] as const

/**
 * Normalize the Host-resolved section into complete settings, falling back to
 * defaults for absent or malformed values.
 * @param value - the section value from the config form snapshot.
 * @returns complete settings.
 */
function normalize(value: unknown): DiagramSettings {
  const source = value !== null && typeof value === 'object' ? value as Record<string, unknown> : {}
  const pick = <T extends string>(key: string, allowed: readonly T[], fallback: T): T => {
    const candidate = source[key]
    return typeof candidate === 'string' && allowed.includes(candidate as T) ? candidate as T : fallback
  }
  const number = (key: string, fallback: number): number => {
    const candidate = source[key]
    return typeof candidate === 'number' && Number.isFinite(candidate) ? candidate : fallback
  }
  return {
    theme: pick('theme', DIAGRAM_THEME_MODES, DEFAULT_DIAGRAM_SETTINGS.theme),
    layout: pick('layout', DIAGRAM_LAYOUTS, DEFAULT_DIAGRAM_SETTINGS.layout),
    look: pick('look', DIAGRAM_LOOKS, DEFAULT_DIAGRAM_SETTINGS.look),
    fontSize: number('fontSize', DEFAULT_DIAGRAM_SETTINGS.fontSize),
    nodeSpacing: number('nodeSpacing', DEFAULT_DIAGRAM_SETTINGS.nodeSpacing),
    rankSpacing: number('rankSpacing', DEFAULT_DIAGRAM_SETTINGS.rankSpacing),
    padding: number('padding', DEFAULT_DIAGRAM_SETTINGS.padding),
    curve: pick('curve', DIAGRAM_CURVES, DEFAULT_DIAGRAM_SETTINGS.curve),
    wrappingWidth: number('wrappingWidth', DEFAULT_DIAGRAM_SETTINGS.wrappingWidth),
  }
}

/**
 * Render the row's one-line description, or the editable form on its page.
 * @param props - the view the Plugins page asks for, the Host form, and copy.
 * @returns the summary line, the form, or the unavailable/loading note.
 */
export function MermaidConfigPage({ view, form, t }: MermaidConfigPageProps): ReactNode {
  const state = form?.state
  const current = useMemo(() => normalize(state?.value), [state?.value])
  const [draft, setDraft] = useState<DiagramSettings>(current)
  const [saving, setSaving] = useState(false)
  const [outcome, setOutcome] = useState<'saved' | 'failed' | undefined>(undefined)
  useEffect(() => { setDraft(current) }, [current])

  if (view === 'summary') return <>{t('config.summary')}</>
  if (form === undefined || state === undefined) return <p className={css.note}>{t('config.unavailable')}</p>
  if (state.status === 'loading') return <p className={css.note}>{t('config.loading')}</p>

  const disabled = state.status !== 'ready' || !state.writable || saving
  const changed = SETTING_KEYS.filter(key => draft[key] !== current[key])
  const set = <K extends keyof DiagramSettings>(key: K, value: DiagramSettings[K]): void => {
    setDraft(previous => ({ ...previous, [key]: value }))
  }
  const save = (): void => {
    setSaving(true)
    setOutcome(undefined)
    const ops = changed.map(key => ({ op: 'set' as const, path: [key as string], value: draft[key] }))
    form.mutate(ops, state.revision).then(
      (accepted) => { setOutcome(accepted ? 'saved' : 'failed') },
      () => { setOutcome('failed') },
    ).finally(() => { setSaving(false) })
  }

  return (
    <div className={css.page} data-mermaid-config="">
      <p className={css.hint}>{t('config.hint')}</p>
      <div className={css.grid}>
        <label className={css.field}>
          <span className={css.label}>{t('config.theme')}</span>
          <select className={css.select} disabled={disabled} value={draft.theme}
            onChange={event => { set('theme', event.target.value as DiagramThemeMode) }}>
            {DIAGRAM_THEME_MODES.map(mode => <option key={mode} value={mode}>{mode}</option>)}
          </select>
        </label>
        <label className={css.field}>
          <span className={css.label}>{t('config.layout')}</span>
          <select className={css.select} disabled={disabled} value={draft.layout}
            onChange={event => { set('layout', event.target.value as DiagramLayout) }}>
            {DIAGRAM_LAYOUTS.map(mode => <option key={mode} value={mode}>{mode}</option>)}
          </select>
        </label>
        <label className={css.field}>
          <span className={css.label}>{t('config.look')}</span>
          <select className={css.select} disabled={disabled} value={draft.look}
            onChange={event => { set('look', event.target.value as DiagramLook) }}>
            {DIAGRAM_LOOKS.map(mode => <option key={mode} value={mode}>{mode}</option>)}
          </select>
        </label>
        <label className={css.field}>
          <span className={css.label}>{t('config.curve')}</span>
          <select className={css.select} disabled={disabled} value={draft.curve}
            onChange={event => { set('curve', event.target.value as DiagramCurve) }}>
            {DIAGRAM_CURVES.map(mode => <option key={mode} value={mode}>{mode}</option>)}
          </select>
        </label>
        {NUMBER_FIELDS.map(([key, label, min, max]) => (
          <label key={key} className={css.field}>
            <span className={css.label}>{t(label)}</span>
            <input className={css.number} type="number" min={min} max={max} disabled={disabled} value={draft[key]}
              onChange={(event) => {
                const value = Number(event.target.value)
                if (Number.isFinite(value)) set(key, value)
              }} />
          </label>
        ))}
      </div>
      <div className={css.actions}>
        <Button variant="primary" size="sm" disabled={disabled || changed.length === 0} onClick={save}>
          {saving ? t('config.saving') : t('config.save')}
        </Button>
        {outcome === 'saved' ? <span className={css.saved}>{t('config.saved')}</span> : null}
        {outcome === 'failed' ? <span className={css.failed}>{t('config.failed')}</span> : null}
      </div>
    </div>
  )
}
