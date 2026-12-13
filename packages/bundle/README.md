# @luoanb/dsh-bundle

Composition layer for the luoanb plugins.

- `package.json` declares `dsh.bundle.patch` and the supported `engines.dsh` range.
- `cordis.patch.yml` inserts one row per plugin this bundle ships, by package name.
- Install with `dsh plugin --profile <name> add <this package>`, which appends this bundle to the profile's `dsh.profile.bundles`.
