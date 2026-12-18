#!/usr/bin/env node
/**
 * Prints the CHANGELOG.md section for one version — the body of the GitHub release.
 * changelogen generates the content (`npx changelogen --release -r <version>`), this
 * only lifts the section back out for `gh release create --notes-file`.
 */
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const version = (process.argv[2] ?? '').trim().replace(/^v/, '')
if (version.length === 0) {
  console.error('usage: release-notes.mjs <version>')
  process.exit(1)
}

const file = path.join(fileURLToPath(new URL('..', import.meta.url)), 'CHANGELOG.md')
const lines = fs.readFileSync(file, 'utf8').split(/\r\n|\r|\n/)
const heading = /^##\s+v?(\S+)\s*$/
const nextHeading = /^##\s/
const start = lines.findIndex(line => heading.exec(line)?.[1] === version)

if (start === -1) {
  console.error(`[release] no "## v${version}" section in CHANGELOG.md`)
  process.exit(1)
}

let end = lines.findIndex((line, index) => index > start && nextHeading.test(line))
if (end === -1)
  end = lines.length

const body = lines.slice(start + 1, end).join('\n').trim()
if (!body) {
  console.error(`[release] empty CHANGELOG.md section for ${version}`)
  process.exit(1)
}

process.stdout.write(`${body}\n`)
