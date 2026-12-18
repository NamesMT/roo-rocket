/**
 * @module rr/marketplace
 * @description This module contains special instructions and functions for Roo Marketplace use.
 */

import type { UnpackOptions } from 'config-rocket/cli'
import { logger } from '~/helpers/logger'

export type MarketplaceContext = (
  {
    target: 'project'
  } | {
    target: 'global'
    globalFileNames: {
      mcp: string
      mode: string
    }
  }
)

function isFileName(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '' && value !== '.' && value !== '..'
    && !value.includes('/') && !value.includes('\\') && !value.includes('\0')
}

export function assertsMpContext(context: unknown): asserts context is MarketplaceContext {
  if (!context || typeof context !== 'object' || !('target' in context))
    throw new Error('`target` is required')

  if (context.target === 'project')
    return
  if (context.target !== 'global')
    throw new Error('`target` must be either "global" or "project"')

  if (!('globalFileNames' in context) || !context.globalFileNames || typeof context.globalFileNames !== 'object')
    throw new Error('`globalFileNames` is required when `target` is "global"')

  const names = context.globalFileNames
  if (!('mcp' in names) || !isFileName(names.mcp))
    throw new Error('`globalFileNames.mcp` must be a filename')
  if (!('mode' in names) || !isFileName(names.mode))
    throw new Error('`globalFileNames.mode` must be a filename')
  if (names.mcp === names.mode)
    throw new Error('MCP and mode settings require different filenames')
}

export function registerMarketplaceHooks(hookable: NonNullable<UnpackOptions['hookable']>, context: MarketplaceContext) {
  assertsMpContext(context)
  if (context.target === 'project')
    return

  const { mcp, mode } = context.globalFileNames
  const allowedFiles = new Set(['.roo/mcp.json', '.roomodes'])
  hookable.hook('onFrameFile', ({ filePath, skipFile }) => {
    if (!allowedFiles.has(filePath)) {
      logger.warn(`Unsupported file for global installation: ${filePath}, skipping...`)
      skipFile()
    }
  })
  hookable.hook('onFileOutput', (state) => {
    if (state.filePath.endsWith('/.roo/mcp.json'))
      state.filePath = state.filePath.slice(0, -'.roo/mcp.json'.length) + mcp
    else if (state.filePath.endsWith('/.roomodes'))
      state.filePath = state.filePath.slice(0, -'.roomodes'.length) + mode
  })
}
