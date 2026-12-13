/**
 * Fullscreen toggle, browser half: one toolbar button at the right end of the
 * Session header's utilities row. The button is Web-only in practice — the
 * component renders nothing inside the Desktop shell or without the Fullscreen
 * API — and its copy follows the Client locale service.
 */

// Type-only: pulls the locale plugin's Context merge (ctx.locale).
import type {} from '@deepseek-ai/dsh-client-locale/client'
// Type-only: ctx.slots and the Session header's SlotMap merge.
import type {} from '@deepseek-ai/dsh-client-ui-slots/client'
// Type-only: the ctx.slots service declaration.
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
// Type-only: the conversation header's utilities SlotMap declaration.
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import type { Context } from '@deepseek-ai/cordis'
import { FullscreenToggle, type FullscreenToggleProps } from './FullscreenToggle.tsx'
import { de, en, es, fr, ja, ko, pt, ru, zh, type FullscreenToggleKey } from './locales.ts'

export type { FullscreenToggleProps } from './FullscreenToggle.tsx'
export type { FullscreenToggleKey, FullscreenToggleLabels } from './locales.ts'

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface LocaleNamespaceMap {
    /** Fullscreen button copy. */
    fullscreenToggle: FullscreenToggleKey
  }
}

/** Dictionary namespace owned by this plugin. */
export const NS = 'fullscreenToggle'

/** Required browser services: the dictionary and the slot registry. */
export const inject = ['locale', 'slots']

/**
 * Register the fullscreen button in the Session header's utilities row.
 * @param ctx - the browser plugin context.
 */
export function apply(ctx: Context): void {
  ctx.effect(
    () => ctx.locale.register(NS, { zh, en, ja, ko, de, fr, es, pt, ru }),
    'client-ui-fullscreen: dictionaries',
  )
  const t = ctx.locale.bind(NS)
  ctx.effect(
    () => ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register({
      name: 'conversation.session.header.utilities',
      id: 'fullscreen-toggle',
      order: 0,
      inject: (): FullscreenToggleProps => ({ labels: { enter: t('enter'), exit: t('exit') } }),
    }, FullscreenToggle)),
    'client-ui-fullscreen: header utility',
  )
}
