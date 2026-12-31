// Lite edition stub: implementation removed; class kept for DI / type contracts only.
import { BaseService, Injectable } from '@main/core/lifecycle'
import type { BinaryInstallByNameRequest } from '@shared/types/binary'
import type { LocalAgentInstallResult, LocalAgentUninstallComponent, LocalAgentUninstallResult } from '@shared/ai/localAgent'

@Injectable('LocalAgentInstallService')
export class LocalAgentInstallService extends BaseService {
  onLocalAgentEnabled(presetId?: string): void { return undefined }
  install(presetId: string, targetVersion?: string, systemOnly?: any): Promise<LocalAgentInstallResult> { return Promise.resolve(undefined) }
  installCli(arg0: BinaryInstallByNameRequest): Promise<LocalAgentInstallResult> { return Promise.resolve(undefined) }
  acquirePresetLaunchLease(presetId: string): Disposable { return undefined as any }
  isUninstalling(presetId: string): boolean { return false }
  getUninstallComponents(presetId: string, expectedPath: string): Promise<LocalAgentUninstallComponent[]> { return Promise.resolve([]) }
  uninstall(presetId: string, expectedPath: string, expectedComponents?: LocalAgentUninstallComponent[]): Promise<LocalAgentUninstallResult> { return Promise.resolve(undefined) }
  uninstallCli(name: string, expectedPath: string): Promise<LocalAgentUninstallResult> { return Promise.resolve(undefined) }
  getVersion(presetId: string, latest: boolean, arg2?: { autoUpgrade?: boolean }) { return Promise.resolve({ canUpgrade: false, current: undefined }) }
}
