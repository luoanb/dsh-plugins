# @luoanb/dsh-client-ui-fullscreen

A toolbar button in the Web session header that toggles browser fullscreen.

## What it does

- Registers one entry in the Session header's utilities row (`conversation.session.header.utilities`) with `order: 0`, so it sits at the right end of the row, after the shipped session-panel and schedule-catalog entries.
- Clicking it calls `document.documentElement.requestFullscreen()`; clicking again calls `document.exitFullscreen()`.
- The icon (expanding or contracting brackets), the accessible name, and `aria-pressed` follow the real fullscreen state, including exits the browser performs itself (`Esc`, `F11`), through the `fullscreenchange` event.
- Copy follows the Client locale service: `en`, `zh`, `ja`, `ko`, `de`, `fr`, `es`, `pt`, `ru`.

## Where it does not appear

- **Desktop shell** — the packaged Desktop app embeds the same Web UI in Electron. The button detects the `Electron/` user-agent token and renders nothing there, because the window is already managed by the app.
- **Browsers without the Fullscreen API** — most phones, and older Safari. The component requires `document.fullscreenEnabled` and `documentElement.requestFullscreen`; when either is missing it renders nothing, so a click can never fail silently.
- **No Session selected** — the utilities row belongs to the per-Session header; a blank session hides it, so the button is absent until a Session is open. This is the slot's own contract, not a plugin choice.

## Files

| File | Role |
|---|---|
| `src/index.ts` | Node half: empty `apply()` so the Loader row activates; the UI lives in the browser half. |
| `src/client/index.ts` | Browser half: registers the dictionary and the header utility. |
| `src/client/FullscreenToggle.tsx` | The button, its glyph, and the fullscreen state subscription. |
| `src/client/FullscreenToggle.module.css` | Square 28px geometry for the icon-only control in the utilities row. |
| `src/client/fullscreen.ts` | Pure fullscreen/desktop detection helpers (document passed in, so they are testable). |
| `src/client/locales.ts` | The nine dictionaries. |

The row is inserted by `packages/bundle/cordis.patch.yml` as `luoanb-client-ui-fullscreen`.

## Verify

```sh
pnpm --filter @luoanb/dsh-client-ui-fullscreen typecheck
pnpm --filter @luoanb/dsh-client-ui-fullscreen build
pnpm test
```

`tests/fullscreen.spec.ts` covers the desktop token, the capability gate, enter/exit/toggle, refused requests, and listener disposal. After installing the bundle, the button appears at the right end of the header utilities; the boot graph only picks up the new row after the Web host recomposes, so restart the profile process and reload the page.
