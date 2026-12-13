# dsh-plugins

Out-of-tree DeepSeek Harness (DSH) plugins, composed into a DSH profile as one **bundle**. Nothing here modifies the harness repository: plugins depend only on published `@deepseek-ai/dsh-*` packages and are installed into a profile with `dsh plugin add`.

## Layout

```
packages/
  hello-plugin/   @luoanb/dsh-hello-plugin   minimal host plugin (proves the pipeline)
  bundle/         @luoanb/dsh-bundle         composition layer: dsh.bundle -> cordis.patch.yml
```

- A **plugin package** is an ordinary Cordis plugin: `apply(ctx)` mounted by a Loader row. Client-side plugins additionally declare `dsh.client` in `package.json`.
- A **bundle package** ships a patch layer (`dsh.bundle.patch`) that inserts the plugin rows; installing the bundle appends it to the profile's `dsh.profile.bundles`.
- The **profile** (`$DSH_HOME/profiles/<name>`) owns the final composition: bundle layers, then its own `cordis.patch.yml`, then the home patch.

## Install into a profile

```sh
# from the parent directory that contains this checkout, link the bundle checkout
dsh plugin --profile plugins-dev add ./dsh-plugins/packages/bundle
```

Tarball distribution is for published packages: `pnpm pack` rewrites `workspace:*` to the sibling package's version, so `@luoanb/dsh-hello-plugin` must be installable from a registry (or a local registry) before `dsh plugin add <bundle>.tgz` succeeds. Linking the checkout above keeps the monorepo's own `node_modules` and needs no registry.

Verify the layer without booting:

```sh
dsh --profile plugins-dev --dump-config | grep -A3 luoanb
```

Then boot a surface that owns the profile, for example `dsh --profile plugins-dev`.

## Roadmap (migrated from the harness fork)

- `loop-counts`, `loop-rules`, `client-ui-settings-loop-rules` — host/client plugins
- `client-frontend-executor` — client plugin
- `client-ui-image-zoom`, `client-ui-document-cycle`, `client-ui-stats` — client plugins

Each becomes its own package and its rows are inserted by `packages/bundle/cordis.patch.yml`. Client packages use the harness build (tsdown + `dsh.client` declaration) once they carry TypeScript; this skeleton stays plain JavaScript so installation needs no build step.

## Conventions

- Bundle: `dsh.bundle.patch` + `engines.dsh` semver range; peer-depend on the `@deepseek-ai/dsh-*` packages the plugins share with the host.
- Patches reference plugins by package name (`@luoanb/...`), never by relative source path.
- Keep `workspace:*` for in-repo dependencies; `pnpm pack` rewrites them to versions for distribution.
