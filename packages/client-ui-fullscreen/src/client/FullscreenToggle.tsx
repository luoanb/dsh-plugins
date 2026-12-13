/**
 * Toolbar button that toggles browser fullscreen.
 *
 * It renders nothing outside a browser page: the Desktop shell embeds the same
 * Web UI inside Electron, and a browser without the Fullscreen API (most
 * phones) cannot honor the action. Everything else is a plain toolbar button
 * whose icon, accessible name, and pressed state follow the real fullscreen
 * state, including exits the browser performs on its own (`Esc`, F11).
 */

import { useEffect, useState, type ReactElement } from 'react'
import { Button, Tooltip } from '@deepseek-ai/dsh-client-ui-primitives/client'
import css from './FullscreenToggle.module.css'
import {
  canUseFullscreen,
  isDesktopShell,
  isFullscreenActive,
  subscribeFullscreen,
  toggleFullscreen,
  type FullscreenDocument,
} from './fullscreen.ts'
import type { FullscreenToggleLabels } from './locales.ts'

/** Props injected by the client plugin: the localized button copy. */
export interface FullscreenToggleProps {
  readonly labels: FullscreenToggleLabels
}

/**
 * Decide once per mount whether this page shows the button at all.
 * @returns true for a browser page whose document supports fullscreen.
 */
function canShowButton(): boolean {
  if (typeof document === 'undefined') return false
  if (isDesktopShell(typeof navigator === 'undefined' ? undefined : navigator.userAgent)) return false
  return canUseFullscreen(document as FullscreenDocument)
}

/**
 * Four corner brackets, drawn inward while fullscreen so the icon reads as the
 * action the click performs.
 * @param props.active - whether the page is currently fullscreen.
 * @returns the decorative glyph.
 */
function FullscreenGlyph({ active }: { readonly active: boolean }): ReactElement {
  const path = active
    ? 'M6 2v4H2M10 14v-4h4M14 6h-4V2M2 10h4v4'
    : 'M2 6V2h4M14 10v4h-4M2 10v4h4M14 6V2h-4'
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d={path} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * Render the fullscreen toggle, or nothing when the page cannot use it.
 * @param props.labels - localized copy for the two directions.
 * @returns the toolbar button or null.
 */
export function FullscreenToggle({ labels }: FullscreenToggleProps): ReactElement | null {
  const [available] = useState(canShowButton)
  const [active, setActive] = useState(() => available && isFullscreenActive(document as FullscreenDocument))

  useEffect(() => {
    if (!available) return
    const doc = document as FullscreenDocument
    setActive(isFullscreenActive(doc))
    return subscribeFullscreen(doc, () => { setActive(isFullscreenActive(doc)) })
  }, [available])

  if (!available) return null

  const label = active ? labels.exit : labels.enter
  return (
    <Tooltip label={label} side="bottom">
      <Button
        variant="toolbar"
        size="sm"
        className={css.button}
        icon={<FullscreenGlyph active={active} />}
        aria-label={label}
        aria-pressed={active}
        onClick={() => { void toggleFullscreen(document as FullscreenDocument).then(setActive) }}
      />
    </Tooltip>
  )
}
