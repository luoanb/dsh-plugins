/**
 * Fullscreen toggle, node half. The empty apply exists so the plugin appears in
 * the host cordis.yml / Loader; the browser half owns the toolbar button through
 * exports["./client"], discovered from the package.json dsh.client declaration.
 */

/** Host plugin body — no host-side behavior for this client-only surface plugin. */
export function apply(): void {}
