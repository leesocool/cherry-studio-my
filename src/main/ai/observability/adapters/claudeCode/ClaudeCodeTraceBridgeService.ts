// Lite edition stub: implementation removed; class kept for DI / type contracts only.
import { BaseService, Injectable, ServicePhase } from '@main/core/lifecycle'
import type { ClaudeCodeTraceContext } from './ClaudeCodeOtlpAdapter'

export class ClaudeCodeTraceBridgeService extends BaseService {
  onActivate(): Promise<void> { return undefined }
  onDeactivate(): Promise<void> { return undefined }
  isTraceModeEnabled(): boolean { return false }
  prepareTrace(arg0: ClaudeCodeTraceContext): Promise<Record<string, string> | undefined> { return Promise.resolve(undefined as never) }
  refreshTraceContext(arg0: ClaudeCodeTraceContext): void { return undefined }
}
