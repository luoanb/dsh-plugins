/**
 * Run the client build with the upstream workspace's tsdown.
 *
 * The client bundle preset resolves helpers relative to the upstream checkout
 * and must run on the toolchain that workspace pins. This workspace's own
 * tsdown resolution fails it today with an opaque rolldown "Missing field code"
 * error; the upstream binary builds the same package correctly.
 *
 * Usage: node tools/upstream-tsdown.mjs [tsdown args]
 */

import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const upstream = process.env.DSH_UPSTREAM
  ?? fileURLToPath(new URL('../../deepseek-harness', import.meta.url))
const binary = join(upstream, 'node_modules', '.bin', 'tsdown')

if (!existsSync(binary)) {
  console.error(`upstream-tsdown: no tsdown at ${binary}; set DSH_UPSTREAM to the harness checkout`)
  process.exit(1)
}

const result = spawnSync(binary, process.argv.slice(2), { stdio: 'inherit', cwd: process.cwd() })
if (result.error !== undefined) {
  console.error(`upstream-tsdown: ${result.error.message}`)
  process.exit(1)
}
process.exit(result.status ?? 1)
