/** Copy for the fullscreen toolbar button, keyed by locale. */

/** Prose the button shows for entering and leaving fullscreen. */
export interface FullscreenToggleLabels {
  /** Tooltip and accessible name while the page is not fullscreen. */
  enter: string
  /** Tooltip and accessible name while the page is fullscreen. */
  exit: string
}

/** Locale keys this plugin's dictionary registers. */
export type FullscreenToggleKey = keyof FullscreenToggleLabels

export const en: Record<FullscreenToggleKey, string> = {
  enter: 'Enter fullscreen',
  exit: 'Exit fullscreen',
}

export const zh: Record<FullscreenToggleKey, string> = {
  enter: '进入全屏',
  exit: '退出全屏',
}

export const ja: Record<FullscreenToggleKey, string> = {
  enter: '全画面表示',
  exit: '全画面を終了',
}

export const ko: Record<FullscreenToggleKey, string> = {
  enter: '전체 화면',
  exit: '전체 화면 종료',
}

export const de: Record<FullscreenToggleKey, string> = {
  enter: 'Vollbild',
  exit: 'Vollbild beenden',
}

export const fr: Record<FullscreenToggleKey, string> = {
  enter: 'Plein écran',
  exit: 'Quitter le plein écran',
}

export const es: Record<FullscreenToggleKey, string> = {
  enter: 'Pantalla completa',
  exit: 'Salir de pantalla completa',
}

export const pt: Record<FullscreenToggleKey, string> = {
  enter: 'Tela cheia',
  exit: 'Sair da tela cheia',
}

export const ru: Record<FullscreenToggleKey, string> = {
  enter: 'На весь экран',
  exit: 'Выйти из полноэкранного режима',
}
