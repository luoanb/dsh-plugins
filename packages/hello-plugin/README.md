# @luoanb/dsh-hello-plugin

Minimal host plugin: mounts as one Loader row and logs `[luoanb-hello] plugin loaded`.

- Entry: `index.js` exporting `name` and `apply(ctx)`.
- No dependencies: it exists to prove the bundle pipeline (install -> compose -> mount).

Replace or extend it as the first real plugin migrates in.
