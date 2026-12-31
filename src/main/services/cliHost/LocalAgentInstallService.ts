// Lite edition stub: implementation removed; class kept for DI / type contracts only.
import { BaseService, Injectable } from '@main/core/lifecycle'
import type { BinaryInstallByNameRequest } from '@shared/types/binary'
import type { LocalAgentInstallResult, LocalAgentUninstallComponent, LocalAgentUninstallResult } from '@shared/ai/localAgent'

@Injectable('LocalAgentInstallService')
export class LocalAgentInstallService extends BaseService {
  onLocalAgentEnabled(presetId?: string): void { return undefined }
  install(presetId: string, targetVersion?: string, systemOnly?: any): Promise<LocalAgentInstallResult> { return Promise.resolve(undefined as any) }
  installCli(arg0: BinaryInstallByNameRequest): Promise<LocalAgentInstallResult> { return Promise.resolve(undefined as any) }
  acquirePresetLaunchLease(presetId: string): Disposable { return ({ dispose: () => {} }) as any }
  isUninstalling(presetId: string): boolean { return (false) as any }
  getUninstallComponents(presetId: string, expectedPath: string): Promise<LocalAgentUninstallComponent[]> { return Promise.resolve([] as any) }
  uninstall(presetId: string, expectedPath: string, expectedComponents?: LocalAgentUninstallComponent[]): Promise<LocalAgentUninstallResult> { return Promise.resolve(undefined as any) }
  uninstallCli(name: string, expectedPath: string): Promise<LocalAgentUninstallResult> { return Promise.resolve(undefined as any) }
  getVersion(presetId: string, latest: boolean, arg2?: { autoUpgrade?: boolean }) { return Promise.resolve({ canUpgrade: false, current: undefined } as any) }
}
