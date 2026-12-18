import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'

// Keep the fixture under the repository so the copied script resolves semver.
const root = fs.mkdtempSync(path.join(import.meta.dirname, '.release-'))
try {
  fs.mkdirSync(path.join(root, 'scripts'))
  const script = 'scripts/check-release-version.mjs'
  fs.copyFileSync(new URL('./check-release-version.mjs', import.meta.url), path.join(root, script))
  fs.writeFileSync(path.join(root, 'package.json'), JSON.stringify({ name: 'fixture', version: '1.0.0-rc.2', private: true }))

  const run = version => spawnSync(process.execPath, [script, version], { cwd: root, encoding: 'utf8' })
  for (const version of ['1.0.0-rc.10', '1.0.0', '2.0.0-alpha.1']) {
    const result = run(version)
    assert.equal(result.status, 0, result.stderr)
  }
  for (const version of ['0.9.9', '1.0.0-rc.1', '1.0.0-rc.2']) {
    const result = run(version)
    assert.equal(result.status, 1, version)
    assert.match(result.stderr, /is not greater than/)
  }
  for (const version of ['', '2.0.0-rc..1', '2.0.0-rc.01', '02.0.0', 'v2.0.0', '2.0.0+build', ' 2.0.0']) {
    const result = run(version)
    assert.equal(result.status, 1, version)
    assert.match(result.stderr, /is not a version/)
  }

  const notesScript = 'scripts/release-notes.mjs'
  fs.copyFileSync(new URL('./release-notes.mjs', import.meta.url), path.join(root, notesScript))
  const notes = (changelog) => {
    fs.writeFileSync(path.join(root, 'CHANGELOG.md'), changelog)
    return spawnSync(process.execPath, [notesScript, '2.0.0-rc.1'], { cwd: root, encoding: 'utf8' })
  }
  for (const changelog of ['## v2.0.0-rc.1\n  \n## v1.0.0\nOlder', '## 2.0.0-rc.1\n', '## v2.0.0-rc.10\nOther']) {
    const result = notes(changelog)
    assert.equal(result.status, 1, changelog)
    assert.equal(result.stdout, '')
  }
  const section = notes('## v2.0.0-rc.1\r\n\r\n### Fixes\r\n- First\r\n## 1.0.0\r\nOlder')
  assert.equal(section.status, 0, section.stderr)
  assert.equal(section.stdout, '### Fixes\n- First\n')
}
finally {
  fs.rmSync(root, { recursive: true, force: true })
}
