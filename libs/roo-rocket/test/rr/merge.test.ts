import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { simpleRocketAssemble } from 'config-rocket'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { createHookable } from '~/rr/hookable'
import { registerMarketplaceHooks } from '~/rr/marketplace'

let root: string
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'roo-merge-'))
})
afterEach(async () => {
  await rm(root, { recursive: true, force: true })
})

it.each(['mcp.json', 'preferences.json'])('preserves unrelated settings in %s and replaces complete server entries', async (mcp) => {
  const hookable = createHookable()
  registerMarketplaceHooks(hookable, { target: 'global', globalFileNames: { mcp, mode: 'modes.yaml' } })
  const settings = join(root, mcp)
  const existing = { keep: true, mcpServers: { old: { enabled: true }, updated: { obsolete: true } } }
  await writeFile(settings, JSON.stringify(existing))
  const content = JSON.stringify({ mcpServers: { updated: { enabled: true } } })
  await simpleRocketAssemble({ hookable, outDir: root, filesBuilder: { config: { filePath: '.roo/mcp.json', content } } })
  expect(JSON.parse(await readFile(settings, 'utf8'))).toEqual({
    keep: true,
    mcpServers: { old: { enabled: true }, updated: { enabled: true } },
  })
})

it('adds the first server to a settings file without a server map', async () => {
  const hookable = createHookable()
  registerMarketplaceHooks(hookable, { target: 'global', globalFileNames: { mcp: 'mcp.json', mode: 'modes.yaml' } })
  const settings = join(root, 'mcp.json')
  await writeFile(settings, '{"keep":true}')
  const content = '{"mcpServers":{"new":{}}}'
  await simpleRocketAssemble({ hookable, outDir: root, filesBuilder: { config: { filePath: '.roo/mcp.json', content } } })
  expect(JSON.parse(await readFile(settings, 'utf8'))).toEqual({ keep: true, mcpServers: { new: {} } })
})
