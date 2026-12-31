// Lite edition stub: external toolchain manager (mise/uv/bun/MinGit) removed.
import { BaseService, Injectable } from '@main/core/lifecycle'
import type { CustomToolDefinition } from '@shared/data/preference/preferenceTypes'
import type { BinaryInstallByNameRequest, BinaryRemoveRequest, BinaryRemoveResult, BinaryToolInstalledSizes, BinaryToolSnapshot } from '@shared/types/binary'

@Injectable('BinaryManager')
export class BinaryManager extends BaseService {
  invalidateMiseInstallsCache(): void { return undefined as never }
  getToolSnapshots(requestedNames: string[]): Promise<Record<string, BinaryToolSnapshot>> { return Promise.resolve(undefined as never) }
  tryClearDownloadCaches<T>(clear: () => Promise<T>): Promise<T | null> { return Promise.resolve(undefined as never) }
  getToolInstalledSizes(names: string[]): Promise<BinaryToolInstalledSizes> { return Promise.resolve(undefined as never) }
  getToolInventory(signal?: AbortSignal): Promise<readonly ManagedCliInventoryEntry[]> { return Promise.resolve([]) }
  installByName(request: BinaryInstallByNameRequest): Promise<void> { return Promise.resolve(undefined as never) }
  addCustomTool(definition: CustomToolDefinition): Promise<void> { return Promise.resolve(undefined as never) }
  searchRegistry(query: string): Promise<Array<{ name: string; tool: string }>> { return Promise.resolve([]) }
  getLatestVersions(force?: any): Promise<Record<string, string>> { return Promise.resolve(undefined as never) }
  removeTool(request: BinaryRemoveRequest): Promise<BinaryRemoveResult> { return Promise.resolve(undefined as never) }
}

type ManagedCliInventoryEntry = { name: string; version?: string; path?: string; availability?: any }
