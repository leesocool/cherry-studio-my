// Lite edition stub: implementation removed; class kept for DI / type contracts only.
import { BaseService, Injectable } from '@main/core/lifecycle'
import type { ManagedToolStatusState } from '@shared/types/managedTool'
import type { UniqueModelId } from '@shared/data/types/model'

export type DeepSeekHarnessModelOverride =
  | { kind: 'native'; modelId: string }
  | { kind: 'cherry'; modelId: UniqueModelId }

type DeepSeekHarnessStartInput = { mode?: string; uniqueModelId?: any; [key: string]: any }
@Injectable('DeepSeekHarnessService')
export class DeepSeekHarnessService extends BaseService {
  getStatus(): ManagedToolStatusState { return { status: '', url: '' } }
  isRunning(): boolean { return false }
  writeConfigFiles<T>(write: () => Promise<T>): Promise<T> { return Promise.resolve(undefined as any) }
  applyModel(input: DeepSeekHarnessStartInput): Promise<void> { return Promise.resolve(undefined) }
  selectGatewayModel(_uniqueModelId: UniqueModelId): Promise<void> { return Promise.resolve(undefined) }
  prepareAgent(_sessionId?: string, overrideSelection?: DeepSeekHarnessModelOverride): Promise<{ nativeModel: string } | undefined> { return Promise.resolve({ nativeModel: '' }) }
}
