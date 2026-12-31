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
  getStatus(): ManagedToolStatusState { return ({ status: '', url: '' }) as any }
  isRunning(): boolean { return (false) as any }
  writeConfigFiles<T>(write: () => Promise<T>): Promise<T> { return Promise.resolve(undefined as any as any) }
  applyModel(input: DeepSeekHarnessStartInput): Promise<void> { return Promise.resolve(undefined as any) }
  selectGatewayModel(_uniqueModelId: UniqueModelId): Promise<void> { return Promise.resolve(undefined as any) }
  prepareAgent(_sessionId?: string, overrideSelection?: DeepSeekHarnessModelOverride): Promise<{ nativeModel: string } | undefined> { return Promise.resolve({ nativeModel: '' } as any) }
}
