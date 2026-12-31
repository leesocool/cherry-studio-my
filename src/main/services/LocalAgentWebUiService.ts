// Lite edition stub: implementation removed; class kept for DI / type contracts only.
import { BaseService, Injectable } from '@main/core/lifecycle'
import type { LocalAgentWebUiId } from '@shared/types/managedTool'

@Injectable('LocalAgentWebUiService')
export class LocalAgentWebUiService extends BaseService {
  isRunning(id: LocalAgentWebUiId): boolean { return (false) as any }
  openUrl(id: LocalAgentWebUiId): Promise<string> { return Promise.resolve('' as any) }
}
