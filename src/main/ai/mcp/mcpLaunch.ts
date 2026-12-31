import type { LoggerService } from '@logger'
import { findCommandInShellEnv, findExecutableInEnv } from '@main/utils/commandResolver'
import { mergeEnvironment, sanitizeSpawnEnv } from '@main/utils/env'

export type LaunchCommand = {
  command: string
  args: string[]
  env: Record<string, string>
  resolution: 'system' | 'bundled' | 'unresolved'
  unavailableReason?: string
  lookupError?: unknown
}

export type LaunchResolutionCache = Map<string, Promise<unknown>>

/**
 * Lite edition bundles no external runtimes (bun/uv/mise).
 * Resolves commands from the user's system environment (login shell env / PATH).
 */
export async function resolveLaunchCommand({
  command,
  args,
  logger,
  signal,
  resolutionCache
}: {
  command: string
  args: string[]
  registryUrl?: string
  loginShellEnv: Record<string, string>
  logger: LoggerService
  signal?: AbortSignal
  resolutionCache?: Map<string, Promise<LaunchCommand>>
}): Promise<LaunchCommand> {
  const normalized = command.trim()
  signal?.throwIfAborted()
  if (!normalized) throw new Error('MCP stdio command cannot be empty')

  const env: Record<string, string> = {}
  const cachedPromise = resolutionCache?.get(normalized)
  const findIt = async (): Promise<LaunchCommand> => {
    try {
      const found = normalized === 'npx' || normalized === 'uvx' || normalized === 'uv'
        ? await findExecutableInEnv(normalized, { signal })
        : await findCommandInShellEnv(normalized, {}, signal)
      const cmd = found || normalized
      return {
        command: cmd,
        args,
        env,
        resolution: found ? 'system' : 'unresolved'
      }
    } catch (error) {
      logger.warn('Failed to resolve command from system PATH', { command: normalized, error })
      return { command: normalized, args, env, resolution: 'unresolved', lookupError: error }
    }
  }
  if (resolutionCache) {
    if (!cachedPromise) resolutionCache.set(normalized, findIt())
    return resolutionCache.get(normalized)!
  }
  return findIt()
}

export function buildStdioEnvironment(
  loginShellEnv: Record<string, string>,
  serverEnv: Record<string, string>
): Record<string, string> {
  return sanitizeSpawnEnv(mergeEnvironment(loginShellEnv, serverEnv))
}
