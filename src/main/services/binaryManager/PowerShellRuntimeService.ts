import { BaseService, Injectable } from '@main/core/lifecycle'

export interface PowerShellRuntimeStatus {
  phase: 'missing' | 'installing' | 'ready' | 'error'
  version?: string
  error?: string
}

@Injectable('PowerShellRuntimeService')
export class PowerShellRuntimeService extends BaseService {
  getStatus(): PowerShellRuntimeStatus { return { phase: 'missing' } }
  ensure(): PowerShellRuntimeStatus { return this.getStatus() }
  getInstalledExecutable(): string | undefined { return undefined }
}
