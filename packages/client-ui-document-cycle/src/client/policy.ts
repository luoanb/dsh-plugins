/** Viewer-cycle policy: two or three viewers switch on the click; longer lists keep the menu. */

/** How many viewers one click may cycle through. */
const CYCLE_VIEWERS_LIMIT = 3

/**
 * Select the viewer one click shows.
 * @param candidates - viewer ids the file offers, in display order.
 * @param selectedId - the viewer the tab shows.
 * @returns the next id, wrapping past the last, or undefined to open the viewer menu.
 */
export function nextViewer(candidates: readonly string[], selectedId: string | undefined): string | undefined {
  if (candidates.length < 2 || candidates.length > CYCLE_VIEWERS_LIMIT) return undefined
  const index = candidates.indexOf(selectedId ?? '')
  return candidates[(index + 1) % candidates.length]
}
