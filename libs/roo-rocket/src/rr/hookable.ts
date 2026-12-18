/**
 * @module rr/hookable
 * @description This module contains the main hookable instance of Roo Rocket, with default hooks registered.
 */

import type { UnpackOptions } from 'config-rocket/cli'
import { readFile } from 'node:fs/promises'
import { defu } from 'defu'
import { createHooks } from 'hookable'
import { basename } from 'pathe'
import { logger } from '~/helpers/logger'

/**
 * Workaround for unjs/hookable#116
 */
export function createHookable(): NonNullable<UnpackOptions['hookable']> {
  const instance = createHooks() as NonNullable<UnpackOptions['hookable']>

  // Hook to only allow specific file patterns
  instance.hook('onFrameFile', ({ filePath, skipFile }) => {
    if (!/^\.(?:roomodes|roo\/.*)$/.test(filePath)) {
      logger.warn(`Unallowed frame structure found: ${filePath}, skipping...`)
      skipFile()
    }
  })

  // Hook to allow .roomodes to be merged (it's yaml under the hood)
  instance.hook('onFileOutput', async (state) => {
    // Keep the file's role when the Marketplace hook changes its destination.
    if (state.filePath.endsWith('/.roo/mcp.json'))
      state.fid = 'roo-mcp'

    if (state.filePath.endsWith('.roomodes')) {
      state.mergeType = 'yaml'
      state.isValidFileToMerge = true
    }
  })

  // Hook to handle modes and mcp json merging
  instance.hook('onFileOutputJsonMerge', async (state) => {
    if (basename(state.filePath).includes('mode')) {
      const newData = JSON.parse(state.data)
      if (newData.customModes) {
        const existingModeSlugs = new Set<string>()
        const oldData = JSON.parse(await readFile(state.filePath, 'utf8'))
        const mergedData = defu(newData, oldData)
        const dedupedModes = mergedData.customModes.filter((mode: any) => {
          if (existingModeSlugs.has(mode.slug)) {
            logger.info(`Present roomode entry overwritten: ${mode.slug}`)
            return false
          }

          return existingModeSlugs.add(mode.slug) && true
        })

        const result = { ...mergedData, customModes: dedupedModes }
        state.mergeResult = JSON.stringify(result, null, 2)
      }
    }

    if (state.fid === 'roo-mcp' || basename(state.filePath).includes('mcp')) {
      const newData = JSON.parse(state.data)
      if (newData.mcpServers) {
        const oldData = JSON.parse(await readFile(state.filePath, 'utf8'))
        // An incoming server replaces its whole definition, including removed options.
        const mergedData = defu(newData, oldData)
        mergedData.mcpServers = { ...oldData.mcpServers, ...newData.mcpServers }
        state.mergeResult = JSON.stringify(mergedData, null, 2)
      }
    }
  })

  return instance
}

/**
 * Main hookable instance of Roo Rocket, with default hooks registered.
 */
export const hookable: NonNullable<UnpackOptions['hookable']> = createHookable()
