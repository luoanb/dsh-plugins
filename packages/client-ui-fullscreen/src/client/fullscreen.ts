/**
 * Fullscreen detection and toggling for the browser page.
 *
 * The toolbar button is meant for browsers only: the Desktop shell renders the
 * same Web UI inside Electron, where the window is already managed by the app,
 * so the caller asks {@link isDesktopShell} first and renders nothing there.
 * Everything here takes the document (or a structural stand-in) as an argument
 * so the behavior is testable without a DOM.
 */

/** The slice of `Document` the fullscreen operations need. */
export interface FullscreenDocument {
  readonly fullscreenEnabled?: boolean | undefined
  readonly fullscreenElement?: Element | null | undefined
  readonly documentElement: { readonly requestFullscreen?: (() => Promise<void>) | undefined }
  readonly exitFullscreen?: (() => Promise<void>) | undefined
  addEventListener(type: 'fullscreenchange', listener: () => void): void
  removeEventListener(type: 'fullscreenchange', listener: () => void): void
}

/**
 * Report whether the page runs inside the Desktop (Electron) shell.
 *
 * Electron's default user agent carries an `Electron/<version>` token that a
 * browser tab never has, so the desktop window can be told apart from a real
 * browser without reading any Host capability.
 * @param userAgent - `navigator.userAgent`, or the empty string when absent.
 * @returns true when the page is the Desktop shell rather than a browser tab.
 */
export function isDesktopShell(userAgent: string | undefined): boolean {
  return typeof userAgent === 'string' && /\bElectron\//i.test(userAgent)
}

/**
 * Report whether this document can enter fullscreen at all.
 *
 * Phones and older Safari expose no Fullscreen API on the document; without the
 * capability the button must not render, so a click can never fail silently.
 * @param doc - the page document.
 * @returns true when the element can be made fullscreen.
 */
export function canUseFullscreen(doc: FullscreenDocument): boolean {
  return doc.fullscreenEnabled === true && typeof doc.documentElement.requestFullscreen === 'function'
}

/**
 * Report whether the document is currently fullscreen.
 * @param doc - the page document.
 * @returns true while a fullscreen element is presented.
 */
export function isFullscreenActive(doc: FullscreenDocument): boolean {
  return doc.fullscreenElement != null
}

/**
 * Request fullscreen for the document element and report the settled state.
 *
 * The request rejects when the browser refuses it, for example because the
 * gesture was not user-initiated or a fullscreen permission policy blocks it;
 * the rejection is absorbed because the reported state is what the button shows.
 * @param doc - the page document.
 * @returns whether the document is fullscreen after the attempt.
 */
export async function enterFullscreen(doc: FullscreenDocument): Promise<boolean> {
  try {
    await doc.documentElement.requestFullscreen?.()
  } catch {
    return isFullscreenActive(doc)
  }
  return isFullscreenActive(doc)
}

/**
 * Leave fullscreen and report the settled state.
 * @param doc - the page document.
 * @returns whether the document is fullscreen after the attempt.
 */
export async function exitFullscreen(doc: FullscreenDocument): Promise<boolean> {
  try {
    await doc.exitFullscreen?.()
  } catch {
    return isFullscreenActive(doc)
  }
  return isFullscreenActive(doc)
}

/**
 * Toggle fullscreen from the current state.
 * @param doc - the page document.
 * @returns whether the document is fullscreen after the toggle.
 */
export async function toggleFullscreen(doc: FullscreenDocument): Promise<boolean> {
  return isFullscreenActive(doc) ? exitFullscreen(doc) : enterFullscreen(doc)
}

/**
 * Follow fullscreen changes, including the browser's own `Esc` exit.
 * @param doc - the page document.
 * @param listener - called after every `fullscreenchange`.
 * @returns the disposer that removes the listener.
 */
export function subscribeFullscreen(doc: FullscreenDocument, listener: () => void): () => void {
  doc.addEventListener('fullscreenchange', listener)
  return () => { doc.removeEventListener('fullscreenchange', listener) }
}
