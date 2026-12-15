/** Local image destinations of a previewed Markdown file. */

const WINDOWS_DRIVE = /^[a-z]:[/\\]/iu
const SCHEME = /^[a-z][a-z\d+.-]*:/iu
const UNSERVABLE = /[\u0000-\u001f\u007f]/u

/**
 * Whether a path names an absolute location on either platform.
 * @param path - a native or authored path.
 * @returns true for a drive-letter, rooted, or UNC path.
 */
export function isAbsolutePath(path: string): boolean {
  return WINDOWS_DRIVE.test(path) || path.startsWith('/') || path.startsWith('\\')
}

/**
 * Read the directory part of a path, keeping its trailing separator.
 * @param path - the previewed file's absolute path.
 * @returns the directory with its separator, or the empty string.
 */
export function directoryOf(path: string): string {
  const cut = Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\'))
  return cut === -1 ? '' : path.slice(0, cut + 1)
}

/**
 * Build the authenticated file URL of one authored Markdown image destination.
 * @param base - the document base URI, including any deployment prefix.
 * @param documentPath - the previewed file's absolute path; absent before the Host reports one.
 * @param destination - the authored image URL; query and fragment are not filename components.
 * @returns the file URL, or undefined for absolute HTTP(S) images, schemes, and malformed escapes.
 */
export function markdownImageUrl(base: string, documentPath: string | undefined, destination: string): string | undefined {
  if (!/^https?:/iu.test(base) && !base.startsWith('dsh-app://app/')) return undefined
  const cut = destination.search(/[?#]/u)
  let path: string
  try {
    path = decodeURIComponent(cut === -1 ? destination : destination.slice(0, cut))
  } catch (_error) {
    // Malformed percent escapes do not identify a local file.
    return undefined
  }
  if (path.length === 0) return undefined
  const windowsDrive = WINDOWS_DRIVE.test(path)
  if (!windowsDrive && SCHEME.test(path)) return undefined
  if (!isAbsolutePath(path)) {
    if (documentPath === undefined) return undefined
    path = directoryOf(documentPath) + path
  }
  if (!isAbsolutePath(path) || /^[/\\]{2}/u.test(path) || UNSERVABLE.test(path)) return undefined
  return new URL(`api/file?path=${encodeURIComponent(path)}`, base).href
}
