// Lite edition stub: implementation removed; class kept for DI / type contracts only.
import { BaseService, Injectable } from '@main/core/lifecycle'
import type { CodeBuddyWebUiStatus } from '@shared/types/managedTool'

@Injectable('CodeBuddyWebUiService')
export class CodeBuddyWebUiService extends BaseService {
  isRunning(): boolean { return (false) as any }
  getStatus(): Promise<CodeBuddyWebUiStatus> { return Promise.resolve({ owned: false, status: '', url: '' } as any) }
}
