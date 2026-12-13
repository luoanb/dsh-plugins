# dsh-plugins

Out-of-tree DeepSeek Harness (DSH) plugins, composed into a DSH profile as one **bundle**. Nothing here modifies the harness repository: plugins depend only on published `@deepseek-ai/dsh-*` packages and are installed into a profile with `dsh plugin add`.

## Layout

```
packages/
  hello-plugin/   @luoanb/dsh-hello-plugin   minimal host plugin (TypeScript -> lib/)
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

## Governance (new paradigm)

This project carries the human-agent collaboration mechanism (`.new-paradigm/`), installed through its own installer; the root `AGENTS.md` holds the discovery block. Reinstall, upgrade or remove it from the mechanism repository:

```sh
cd ../new-paradigm
node .new-paradigm/governance/tools/project-lifecycle/src/cli.js status  --target /home/lab/workspace/dsh-plugins
node .new-paradigm/governance/tools/project-lifecycle/src/cli.js upgrade --target /home/lab/workspace/dsh-plugins --dry-run
```

After installing, run `node .new-paradigm/init.js` once in this project; it installs the mechanism tools' locked dependencies only.

The root `package.json` omits `packageManager` on purpose: the mechanism tools install with their own locked pnpm versions, and a root pin makes pnpm try to switch to a self-managed copy that this host's store cannot satisfy. `.npmrc` therefore disables `manage-package-manager-versions`.
