# dsh-plugins

English | [简体中文](README.zh-CN.md)

Out-of-tree DeepSeek Harness (DSH) plugins, composed into a DSH profile as one **bundle**. Nothing here modifies the harness repository: plugins depend only on published `@deepseek-ai/dsh-*` packages and are installed into a profile with `dsh plugin add`.

## Layout

```
packages/
  bundle/         @luoanb/dsh-bundle         composition layer: dsh.bundle -> cordis.patch.yml
```

- A **plugin package** is an ordinary Cordis plugin: TypeScript source under `src/`, built by tsdown to `lib/`, mounted by a Loader row. Client-side plugins additionally declare `dsh.client` in `package.json`.
- A **bundle package** ships a patch layer (`dsh.bundle.patch`) that inserts the plugin rows; installing the bundle appends it to the profile's `dsh.profile.bundles`.
- The **profile** (`$DSH_HOME/profiles/<name>`) owns the final composition: bundle layers, then its own `cordis.patch.yml`, then the home patch.

## Toolchain

| Tool | Version | Role |
|---|---|---|
| tsdown | 0.22.2 | ESM bundling + `dts` (same bundler DSH uses) |
| typescript | 6.0.3 | typecheck (`tsc --noEmit`) |
| vitest | 4.1.11 | tests |
| @changesets/cli | 3.2.0 | multi-package versioning |

Each package builds with `tsdown` (`fixedExtension: false` so output stays `lib/index.js` + `lib/index.d.ts`).

```sh
pnpm install
pnpm build      # pnpm -r build: every package with a build script
pnpm test
pnpm typecheck
```

## Install into a profile

```sh
# from the parent directory that contains this checkout, link the bundle checkout
dsh plugin --profile plugins-dev add ./dsh-plugins/packages/bundle
```

Tarball distribution is for published packages: `pnpm pack` rewrites `workspace:*` to the sibling package's version, so each sibling plugin package (for example `@luoanb/dsh-loop-rules`) must be installable from a registry (or a local registry) before `dsh plugin add <bundle>.tgz` succeeds. Linking the checkout above keeps the monorepo's own `node_modules` and needs no registry.

Verify the layer without booting:

```sh
dsh --profile plugins-dev --dump-config | grep -A3 luoanb
```

Then boot a surface that owns the profile, for example `dsh --profile plugins-dev`.

## Migration status

| Package | Kind | Status |
|---|---|---|
| `loop-counts` | host | migrated: build, typecheck, 12 tests, row composed |
| `loop-rules` | host | migrated: build, typecheck, 35 tests, row composed |
| `client-ui-settings-loop-rules` | client | migrated: built through the upstream client preset, boot graph verified |
| `client-frontend-executor` | client + host | migrated: the harness core now owns the channel protocol and inserts no row; boot graph verified from source |
| `client-ui-mermaid-preview` | client | new: builds through the upstream client preset, typecheck plus 14 tests, row composed |
| `client-ui-image-zoom` | client | migrated: provides the optional `imageViewer` service; the harness default lightbox stays the fallback |
| `client-ui-document-cycle` | client | migrated: provides the optional `documentViewerCycle` policy; the harness keeps the menu fallback |
| `client-ui-stats` | client | migrated: builds through the upstream preset; not inserted into the bundle (opt-in View) |
| `client-ui-fullscreen` | client | new: browser-only fullscreen toggle in the Session header utilities |

Each migrated package is its own package; rows are inserted by `packages/bundle/cordis.patch.yml`.

## Conventions

- Bundle: `dsh.bundle.patch` + `engines.dsh` semver range; peer-depend on the `@deepseek-ai/dsh-*` packages the plugins share with the host.
- Patches reference plugins by package name (`@luoanb/...`), never by relative source path.
- Keep `workspace:*` for in-repo dependencies; `pnpm pack` rewrites them to versions for distribution.

## Governance (new paradigm)

This project carries the human-agent collaboration mechanism (`.new-paradigm/`), installed through its own installer; the root `AGENTS.md` holds the discovery block. Reinstall, upgrade or remove it from the mechanism repository:

```sh
cd ../new-paradigm
node .new-paradigm/governance/tools/project-lifecycle/src/cli.js status  --target "$PWD"
node .new-paradigm/governance/tools/project-lifecycle/src/cli.js upgrade --target "$PWD" --dry-run
```

After installing, run `node .new-paradigm/init.js` once in this project; it installs the mechanism tools' locked dependencies only.

The root `package.json` omits `packageManager` on purpose: the mechanism tools install with their own locked pnpm versions, and a root pin makes pnpm try to switch to a self-managed copy that this host's store cannot satisfy. `.npmrc` therefore disables `manage-package-manager-versions`.

## Client build contract

Client bundles are closure-factory artifacts for the DSH module loader (`window.__ModuleLoader__.load`), so they build through the upstream preset: `tools/client-build.ts` re-exports `packages/client/tsdown.client.ts` from the harness checkout. `tools/upstream-tsdown.mjs` runs that build with the upstream workspace's tsdown, because this workspace's own tsdown resolution fails the preset with an opaque rolldown error. Set `DSH_UPSTREAM` to point at a different checkout.

Licensed under the [MIT license](LICENSE).
