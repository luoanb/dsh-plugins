/**
 * Run the client build with the upstream workspace's tsdown.
 *
 * The client bundle preset resolves helpers relative to the upstream checkout
 * and must run on the toolchain that workspace pins. This workspace's own
 * tsdown resolution fails it today with an opaque rolldown "Missing field code"
 * error; the upstream binary builds the same package correctly.
 *
 * The upstream package is launched through its JavaScript entry with the
 * current Node executable: on Windows `node_modules/.bin/tsdown` is a shell
 * script, so spawning it directly fails with ENOENT.
 *
 * Usage: node tools/upstream-tsdown.mjs [tsdown args]
 */

import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const upstream = process.env.DSH_UPSTREAM
  ?? fileURLToPath(new URL('../../deepseek-harness', import.meta.url))

const entries = [
  join(upstream, 'node_modules', 'tsdown', 'dist', 'run.mjs'),
  join(upstream, 'node_modules', 'tsdown', 'bin', 'tsdown.mjs'),
]
const entry = entries.find((candidate) => existsSync(candidate))

if (entry === undefined) {
  console.error(
    `upstream-tsdown: no tsdown entry under ${join(upstream, 'node_modules', 'tsdown')}; `
    + 'set DSH_UPSTREAM to the harness checkout',
  )
  process.exit(1)
}

const result = spawnSync(process.execPath, [entry, ...process.argv.slice(2)], {
  stdio: 'inherit',
  cwd: process.cwd(),
})
if (result.error !== undefined) {
  console.error(`upstream-tsdown: ${result.error.message}`)
  process.exit(1)
}
process.exit(result.status ?? 1)
