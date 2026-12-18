#!/usr/bin/env node
/** Validates the version a release workflow was dispatched with. */
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import semver from 'semver'

const root = fileURLToPath(new URL('..', import.meta.url))
const requested = process.argv[2] ?? ''
const { version: current } = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))

if (semver.valid(requested) !== requested) {
  console.error(`[release] "${requested}" is not a version — expected 1.2.3 or 1.2.3-rc.1`)
  process.exit(1)
}

if (!semver.gt(requested, current)) {
  console.error(`[release] "${requested}" is not greater than the current ${current}`)
  process.exit(1)
}

console.log(`[release] ${current} -> ${requested}`)
