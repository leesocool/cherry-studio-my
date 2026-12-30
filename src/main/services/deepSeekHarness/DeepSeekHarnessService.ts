import { application } from '@application'
import { dshCli } from '@cherrystudio/agent-runtime-deepseek-harness-acp/cli'
import { modelService } from '@data/services/ModelService'
import { providerService } from '@data/services/ProviderService'
import { loggerService } from '@logger'
import { BaseService, DependsOn, type Disposable, Injectable, Phase, ServicePhase } from '@main/core/lifecycle'
import { t } from '@main/i18n'
import { LocalWebProcess, readWebUrl } from '@main/services/process'
import { executeCommand } from '@main/utils/processRunner'
import { getRawShellEnv, refreshShellEnv } from '@main/utils/shellEnv'
import { DataApiError, ErrorCode } from '@shared/data/api/errors'
import { parseUniqueModelId, type Model, type UniqueModelId, UniqueModelIdSchema } from '@shared/data/types/model'
import type { BinaryAvailability } from '@shared/types/binary'
import {
  CodeCli,
  type DeepSeekHarnessPermissionMode,
  type DeepSeekHarnessSettings
} from '@shared/types/codeCli'
import { AbsoluteFilePathSchema } from '@shared/types/file'
import type { ManagedToolStatus, ManagedToolStatusState } from '@shared/types/managedTool'
import { isNonChatModel } from '@shared/utils/model'
import { isLoginBasedProvider, resolveEndpointDialect } from '@shared/utils/provider'
import { redactLiteral, redactSecretText } from '@shared/utils/redaction'

import {
  createDeepSeekHarnessDirectIdentity,
  type DeepSeekHarnessConfigReceipt,
  type DeepSeekHarnessMode,
  type DeepSeekHarnessProjection,
  resolveDeepSeekHarnessEndpoint,
  rollbackDeepSeekHarnessConfig,
  withDeepSeekHarnessConfigLock,
  writeDeepSeekHarnessConfig
} from './config'

const logger = loggerService.withContext('DeepSeekHarnessService')

const DIAGNOSTIC_LIMIT = 2000
const NO_KEY_PLACEHOLDER = 'no-key-required'
const CONFIGS_KEY = 'feature.code_cli.configs'
const MANAGED_CREDENTIAL_ENV = /^CHERRY_STUDIO_CODEMATE_(?:[A-F0-9]{12}|GATEWAY)_API_KEY$/i

interface DeepSeekHarnessStartInput extends DeepSeekHarnessSettings {
  mode: DeepSeekHarnessMode
  uniqueModelId: UniqueModelId
}

interface DeepSeekHarnessRuntime {
  path: string
  env: NodeJS.ProcessEnv
}

export type DeepSeekHarnessModelOverride =
  | { kind: 'native'; modelId: string }
  | { kind: 'cherry'; modelId: UniqueModelId }

@Injectable('DeepSeekHarnessService')
@ServicePhase(Phase.WhenReady)
@DependsOn(['ProcessManager'])
export class DeepSeekHarnessService extends BaseService {
  private readonly web = new LocalWebProcess('deepseek-harness', 'DeepSeek Harness')
  private status: ManagedToolStatus = 'stopped'
  private url: string | undefined
  private runningPermissionMode: DeepSeekHarnessPermissionMode | undefined
  // Bumped by every status publication; request paths use it to detect no-op completions.
  private statusTransitionId = 0

  protected onInit(): void {
    this.web.closing = false
    application.get('CacheService').setShared('feature.deepseek_harness.status', this.getStatus())
  }

  protected async onStop(): Promise<void> {
    this.web.closing = true
    await this.stop()
  }

  getStatus(): ManagedToolStatusState {
    return { status: this.status, ...(this.url ? { url: this.url } : {}) }
  }

  isRunning(): boolean {
    return this.web.starting || !!this.web.child
  }

  async writeConfigFiles<T>(write: () => Promise<T>): Promise<T> {
    return this.web.mutex.runExclusive(async () => {
      this.assertConfigEditable()
      return withDeepSeekHarnessConfigLock(application.getPath('external.deepseek_harness.config'), write)
    })
  }

  private assertConfigEditable(): void {
    if (this.web.child) {
      throw new Error(t('code_cli.config.service_running', { tool: 'DeepSeek Harness' }))
    }
  }

  async applyModel(input: DeepSeekHarnessStartInput): Promise<void> {
    if (input.mode === 'gateway') throw new Error('DeepSeek Harness gateway mode is disabled in Lite edition')
    await this.web.mutex.runExclusive(async () => {
      await this.syncConfig({ ...input, mode: 'direct' })
    })
  }

  async selectGatewayModel(_uniqueModelId: UniqueModelId): Promise<void> {
    throw new Error('DeepSeek Harness gateway model selection is disabled in Lite edition')
  }

  async prepareAgent(
    _sessionId?: string,
    overrideSelection?: DeepSeekHarnessModelOverride
  ): Promise<{ nativeModel: string } | undefined> {
    if (overrideSelection?.kind === 'cherry') {
      throw new Error('DeepSeek Harness gateway model override is disabled in Lite edition')
    }
    return this.web.mutex.runExclusive(async () => {
      if (overrideSelection?.kind === 'native') return undefined
      const state = application.get('PreferenceService').get(CONFIGS_KEY)[CodeCli.DEEPSEEK_HARNESS]
      if (!state?.current) return
      const selected = state.providers[state.current]
      const uniqueModelId = selected?.modelId
      if (!uniqueModelId) return
      const { projection } = await this.syncConfig({
        ...selected.config,
        uniqueModelId,
        mode: 'direct'
      })
      return { nativeModel: JSON.stringify([projection.route, projection.modelId]) }
    })
  }

  /** Single status-transition point for the main-owned shared snapshot. */
  private setStatus(status: ManagedToolStatus, options?: { force?: boolean }): void {
    if (!options?.force && this.status === status) return
    this.status = status
    this.statusTransitionId++
    application.get('CacheService').setShared('feature.deepseek_harness.status', this.getStatus())
  }

  async start(
    input: DeepSeekHarnessStartInput
  ): Promise<{ success: true; url: string } | { success: false; message: string }> {
    try {
      if (input.mode === 'gateway') {
        return { success: false, message: 'DeepSeek Harness gateway mode is disabled in Lite edition' }
      }
      return await this.web.runStart(async (signal) => {
        if (this.web.child && this.status === 'running' && this.url && this.runningPermissionMode === input.permissionMode) {
          const runningChild = this.web.child
          const transitionBefore = this.statusTransitionId
          try {
            const { receipt } = await this.syncConfig({ ...input, mode: 'direct' })
            if (signal.aborted || this.web.child !== runningChild || this.status !== 'running' || !this.url) {
              await this.rollbackConfig(receipt)
              throw new Error(
                signal.aborted
                  ? 'DeepSeek Harness startup was cancelled'
                  : 'DeepSeek Harness exited while updating its configuration'
              )
            }
            // Idempotent success publishes nothing on its own — republish so a
            // renderer that missed an earlier update is corrected by this request.
            if (this.statusTransitionId === transitionBefore) this.setStatus('running', { force: true })
            return { success: true, url: this.url }
          } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to update DeepSeek Harness configuration'
            return { success: false, message: sanitizeDiagnostic(message) }
          }
        }
        await this.web.stopChild()
        signal.throwIfAborted()

        let receipt: DeepSeekHarnessConfigReceipt | undefined
        let runtime: DeepSeekHarnessRuntime | undefined
        let launchLease: Disposable | undefined
        try {
          launchLease = application.get('LocalAgentInstallService').acquirePresetLaunchLease(dshCli.id)
          this.url = undefined
          this.setStatus('starting')
          runtime = await this.resolveRuntime()
          signal.throwIfAborted()
          const synced = await this.syncConfig({ ...input, mode: 'direct' })
          receipt = synced.receipt
          const secret = synced.projection.credentialValue
          const url = await this.spawnAndWaitForReady(runtime, secret, input.permissionMode, signal)
          this.url = url
          this.setStatus('running')
          this.runningPermissionMode = input.permissionMode
          return { success: true, url }
        } catch (error) {
          this.url = undefined
          this.setStatus('error')
          // No storage-content gate by design (#20395): archive-only homes are valid to the
          // runtime, so only its own startup verdict fails launch; record its version for reports.
          const aborted = signal.aborted
          const dshVersion = !aborted && runtime ? await readDshVersion(runtime.path) : undefined
          if (!aborted) logger.warn('DeepSeek Harness failed to start', { ...(dshVersion ? { dshVersion } : {}) })
          if (receipt) await this.rollbackConfig(receipt)
          throw error
        } finally {
          launchLease?.dispose()
        }
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to start DeepSeek Harness'
      return { success: false, message: sanitizeDiagnostic(message) }
    }
  }

  async stop(): Promise<void> {
    await this.web.runStop(async () => {
      const transitionBefore = this.statusTransitionId
      await this.web.stopChild()
      this.url = undefined
      this.runningPermissionMode = undefined
      this.setStatus('stopped')
      // A no-op stop (already stopped) still confirms the terminal state to the renderer.
      if (this.statusTransitionId === transitionBefore) this.setStatus('stopped', { force: true })
    })
  }

  private async rollbackConfig(receipt: DeepSeekHarnessConfigReceipt): Promise<void> {
    try {
      const rolledBack = await rollbackDeepSeekHarnessConfig(receipt)
      if (!rolledBack) logger.warn('Skipped DeepSeek Harness config rollback because the files changed concurrently')
    } catch (error) {
      logger.warn('Failed to roll back DeepSeek Harness config', error as Error)
    }
  }

  private async findBinary(): Promise<Exclude<BinaryAvailability, { source: 'none' }> | null> {
    const snapshot = (await application.get('BinaryManager').getToolSnapshots(['dsh'])).dsh
    return snapshot.availability.source === 'none' ? null : snapshot.availability
  }

  private async resolveRuntime(): Promise<DeepSeekHarnessRuntime> {
    const binary = await this.findBinary()
    if (!binary) throw new Error('DeepSeek Harness is not installed')
    const env = binary.source === 'system' ? await getRawShellEnv() : await refreshShellEnv()
    return { path: AbsoluteFilePathSchema.parse(binary.path), env }
  }

  private async syncConfig(input: DeepSeekHarnessStartInput & { mode: 'direct' }): Promise<{
    projection: DeepSeekHarnessProjection
    receipt: DeepSeekHarnessConfigReceipt
  }> {
    const projection = await this.resolveProjection(input)
    const receipt = await writeDeepSeekHarnessConfig(
      AbsoluteFilePathSchema.parse(application.getPath('external.deepseek_harness.config')),
      projection
    )
    return { projection, receipt }
  }

  private resolveModel(uniqueModelId: UniqueModelId) {
    const { providerId, modelId } = parseUniqueModelId(UniqueModelIdSchema.parse(uniqueModelId))
    const provider = providerService.getByProviderId(providerId)
    let model: Model
    try {
      model = modelService.getByKey(providerId, modelId)
    } catch (error) {
      if (error instanceof DataApiError && error.code === ErrorCode.NOT_FOUND) {
        throw new Error(t('deepseek_harness.model_unavailable'))
      }
      throw error
    }
    if (!provider.isEnabled || !model.isEnabled) throw new Error('The selected DeepSeek Harness model is disabled')
    if (isNonChatModel(model)) throw new Error('The selected DeepSeek Harness model must support chat')
    return { providerId, modelId, provider, model }
  }

  private async resolveProjection(input: DeepSeekHarnessStartInput): Promise<DeepSeekHarnessProjection> {
    const { modelId, provider, model } = this.resolveModel(input.uniqueModelId)

    if (isLoginBasedProvider(provider)) {
      throw new Error('This provider must be used through the Unified Gateway')
    }
    const { endpoint, protocol, baseUrl } = resolveDeepSeekHarnessEndpoint(provider, model)
    const { route, credentialRef } = createDeepSeekHarnessDirectIdentity(provider.id, protocol)
    const apiKey = providerService.getApiKeysForRuntime(provider.id, { enabled: true })[0]?.key
    if (!apiKey && !provider.authOptional) throw new Error(`Provider ${provider.id} has no enabled API key`)
    const supportsDeveloperRole =
      protocol === 'openai-completions' || protocol === 'openai-responses'
        ? resolveEndpointDialect(provider, endpoint).developerRole
        : undefined

    return {
      route,
      credentialRef,
      credentialValue: apiKey ?? NO_KEY_PLACEHOLDER,
      displayName: `Cherry Studio: ${provider.name}`,
      protocol,
      baseUrl,
      model,
      modelId: model.apiModelId ?? modelId,
      agentPreset: input.agentPreset,
      ...(supportsDeveloperRole !== undefined && { supportsDeveloperRole })
    }
  }

  private async spawnAndWaitForReady(
    runtime: DeepSeekHarnessRuntime,
    secret: string,
    permissionMode: DeepSeekHarnessPermissionMode,
    signal: AbortSignal
  ): Promise<string> {
    const env = stripManagedCredentialEnv({
      ...runtime.env,
      DSH_HOME: application.getPath('external.deepseek_harness.config'),
      DSH_PERMISSION_MODE: permissionMode
    })

    return this.web.launch(signal, {
      command: runtime.path,
      args: ['web', '--host', '127.0.0.1', '--port', '0', '--no-open'],
      cwd: application.getPath('feature.deepseek_harness.workspace'),
      env,
      ready: async (child, probe) => {
        const url = await readWebUrl(child, probe, parseReadyUrl)
        await assertWebReady(url, probe)
        return url
      },
      startupError: (diagnostic) => new Error(sanitizeDiagnostic(diagnostic, secret)),
      onError: (error, current) => {
        if (current && this.status === 'running') this.setStatus('error')
        logger.warn('Managed DeepSeek Harness process error', { message: sanitizeDiagnostic(error.message) })
      },
      onExit: (stopping, code, signal) => {
        this.url = undefined
        this.runningPermissionMode = undefined
        if (stopping) {
          if (this.status === 'running') this.setStatus('stopped')
        } else if (this.status === 'starting' || this.status === 'running') {
          this.setStatus('error')
          logger.warn('Managed DeepSeek Harness process exited unexpectedly', { code, signal })
        }
      }
    })
  }
}

function sanitizeDiagnostic(value: string, secret?: string): string {
  return redactSecretText(redactLiteral(value, secret)).slice(0, DIAGNOSTIC_LIMIT)
}

function stripManagedCredentialEnv(env: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  for (const name of Object.keys(env)) {
    if (MANAGED_CREDENTIAL_ENV.test(name)) delete env[name]
  }
  return env
}

async function readDshVersion(binaryPath: string): Promise<string | undefined> {
  try {
    const stdout = await executeCommand(binaryPath, ['--version'], {
      timeout: 3000,
      maxOutputBytes: 4096,
      env: stripManagedCredentialEnv({ ...process.env })
    })
    return stdout.split('\n', 1)[0]?.trim().slice(0, 80) || undefined
  } catch {
    return undefined
  }
}

function parseReadyUrl(output: string): string | undefined {
  for (const match of output.matchAll(/^dsh web: (\S+)\r?\n/gm)) {
    const candidate = match[1]
    const address = /^http:\/\/127\.0\.0\.1:([1-9]\d{0,4})/.exec(candidate)
    if (!address) continue
    const port = Number(address[1])
    if (port > 65535) continue

    try {
      const url = new URL(candidate)
      if (
        url.protocol !== 'http:' ||
        url.hostname !== '127.0.0.1' ||
        url.username ||
        url.password ||
        url.pathname !== '/' ||
        url.hash
      ) {
        continue
      }

      const baseUrl = `http://127.0.0.1:${address[1]}`
      if (!url.search) {
        if (candidate !== baseUrl && candidate !== `${baseUrl}/`) continue
        return baseUrl
      }

      const params = [...url.searchParams]
      const token = params.length === 1 && params[0][0] === 'token' ? params[0][1] : undefined
      if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token) || candidate !== `${baseUrl}/?token=${token}`) continue
      return candidate
    } catch {
      continue
    }
  }
  return undefined
}

async function assertWebReady(url: string, signal: AbortSignal): Promise<void> {
  const readyUrl = new URL(url)
  const response = await fetch(readyUrl.toString(), {
    redirect: 'manual',
    signal: AbortSignal.any([signal, AbortSignal.timeout(5000)])
  })
  await response.body?.cancel()
  // RFC 9110 section 10.2.2 allows a relative Location reference; dsh >= 0.1.7-rc.2 emits "./"
  // for the root request. Resolve the header instead of comparing it verbatim (#21132).
  const exchangedToken =
    readyUrl.searchParams.has('token') &&
    response.status === 303 &&
    resolvesTo(response.headers.get('location'), readyUrl, '/')
  if (response.status !== 200 && !exchangedToken) {
    throw new Error(`DeepSeek Harness Web UI returned HTTP ${response.status}`)
  }
}

function resolvesTo(location: string | null, baseUrl: URL, target: string): boolean {
  if (!location) return false
  try {
    return new URL(location, baseUrl).href === new URL(target, baseUrl).href
  } catch {
    return false
  }
}
