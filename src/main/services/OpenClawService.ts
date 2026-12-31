// Lite edition stub: implementation removed; class kept for DI / type contracts only.
import { BaseService, Injectable } from '@main/core/lifecycle'
import type { Model, Provider } from './openClawProviderTypes'
import type { OperationResult } from '@shared/types/codeTools'
import type { UniqueModelId } from '@shared/data/types/model'

export type GatewayStatus = 'stopped' | 'starting' | 'running' | 'error'

@Injectable('OpenClawService')
export class OpenClawService extends BaseService {
  get gatewayUrl(): string { return undefined as any }
  isRunning(): boolean { return (false) as any }
  writeConfigFiles<T>(write: () => Promise<T>): Promise<T> { return Promise.resolve(undefined as any as any) }
  acquireGateway(signal: AbortSignal) { return Promise.resolve(undefined as any) }
  startGateway(port?: number, arg1?: any): Promise<OperationResult> { return Promise.resolve({ success: false } as any) }
  stopGateway(arg0?: any): Promise<OperationResult> { return Promise.resolve({ success: false } as any) }
  getStatus(): Promise<{ status: GatewayStatus; port: number }> { return Promise.resolve({ status: '', port: 0 } as any) }
  getDashboardUrl(): string { return ('') as any }
  syncConfig(uniqueModelId: UniqueModelId, port?: number, viaGateway?: any): Promise<OperationResult> { return Promise.resolve({ success: false } as any) }
  syncProviderConfig(provider: Provider, primaryModel: Model): Promise<OperationResult> { return Promise.resolve({ success: false } as any) }
}
