import type { LoggerService } from '@logger'
import { findCommandInShellEnv, findExecutableInEnv } from '@main/utils/commandResolver'
import { mergeEnvironment, sanitizeSpawnEnv } from '@main/utils/env'

type Runner = {
  registryEnv?: (url: string) => Record<string, string>
  notFound: (command: string) => string
}

const uvNotFound = (command: string) =>
  `${command} not found in PATH. Lite edition does not bundle Python/uv; please install uv from https://github.com/astral-sh/uv or add it to your system PATH, then restart Cherry Studio.`

const RUNNERS: Record<string, Runner> = {
  npx: {
    registryEnv: (url) => ({ NPM_CONFIG_REGISTRY: url }),
    notFound: () =>
      'npx not found in PATH. Lite edition does not bundle Node.js or bun; please install Node.js from https://nodejs.org and restart Cherry Studio.'
  },
  uvx: {
    registryEnv: (url) => ({ UV_DEFAULT_INDEX: url, PIP_INDEX_URL: url }),
    notFound: () => uvNotFound('uvx')
  },
  uv: {
    registryEnv: (url) => ({ UV_DEFAULT_INDEX: url, PIP_INDEX_URL: url }),
    notFound: () => uvNotFound('uv')
  }
}

export type LaunchCommand = {
  command: string
  args: string[]
  /** Registry env the resolved package manager reads; merge into the transport env. */
  env: Record<string, string>
  resolution: 'system' | 'bundled' | 'unresolved'
  unavailableReason?: string
  /** Original lookup error when resolution falls back to the configured command. */
  lookupError?: unknown
}

type CommandResolution = Pick<LaunchCommand, 'command' | 'resolution' | 'unavailableReason' | 'lookupError'>

/**
 * Caches ONLY command path/resolution status — never `args` or `env` (those are
 * per-server and must be recomputed on every launch).
 */
export type LaunchResolutionCache = Map<string, Promise<CommandResolution>>

/**
 * Lite edition resolves stdio commands from the user's system environment only
 * (bundled bun/uv are removed). Custom registry mirrors and loginShellEnv are respected.
 */
export async function resolveLaunchCommand({
  command,
  args,
  registryUrl,
  loginShellEnv,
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
  resolutionCache?: LaunchResolutionCache
}): Promise<LaunchCommand> {
  const normalizedCommand = command.trim()
  signal?.throwIfAborted()
  if (!normalizedCommand) {
    throw new Error('MCP stdio command cannot be empty')
  }

  const runner = Object.hasOwn(RUNNERS, normalizedCommand) ? RUNNERS[normalizedCommand] : undefined
  const env = runner?.registryEnv && registryUrl ? runner.registryEnv(registryUrl) : {}

  const runLookup = async (): Promise<CommandResolution> => {
    const systemPath = runner
      ? await findExecutableInEnv(normalizedCommand, { env: loginShellEnv, signal })
      : await findCommandInShellEnv(normalizedCommand, loginShellEnv, signal)
    signal?.throwIfAborted()
    if (systemPath) return { command: systemPath, resolution: 'system' }
    return {
      command: normalizedCommand,
      resolution: 'unresolved',
      ...(runner ? { unavailableReason: runner.notFound(normalizedCommand) } : {})
    }
  }

  let resolution: CommandResolution
  if (!runner) {
    try {
      const key = JSON.stringify([
        normalizedCommand,
        Object.entries(loginShellEnv).sort(([a], [b]) => a.localeCompare(b))
      ])
      const cached = resolutionCache?.get(key)
      if (cached) {
        resolution = await cached
      } else {
        const pending = runLookup()
        if (resolutionCache) {
          resolutionCache.set(key, pending)
          pending.catch(() => {
            if (resolutionCache.get(key) === pending) resolutionCache.delete(key)
          })
        }
        resolution = await pending
      }
    } catch (error) {
      if (signal?.aborted) throw error
      logger.warn('Failed to resolve stdio command; attempting the configured command', {
        command: normalizedCommand,
        error
      })
      resolution = { command: normalizedCommand, resolution: 'unresolved', lookupError: error }
    }
  } else {
    resolution = await runLookup()
  }

  signal?.throwIfAborted()
  logger.debug('Resolved stdio launch command', { resolution: resolution.resolution })
  return {
    ...resolution,
    args: [...args],
    env: { ...env }
  }
}

export function buildStdioEnvironment(
  loginShellEnv: Record<string, string>,
  serverEnv: Record<string, string>
): Record<string, string> {
  return sanitizeSpawnEnv(mergeEnvironment(loginShellEnv, serverEnv))
}
