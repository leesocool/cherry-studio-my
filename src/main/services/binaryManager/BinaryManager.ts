// Lite edition stub: external toolchain manager (mise/uv/bun/MinGit) removed.
import { BaseService, Injectable } from '@main/core/lifecycle'
import type { CustomToolDefinition } from '@shared/data/preference/preferenceTypes'
import type {
  BinaryInstallByNameRequest,
  BinaryRemoveRequest,
  BinaryRemoveResult,
  BinaryToolInstalledSizes,
  BinaryToolSnapshot
} from '@shared/types/binary'

type ManagedCliInventoryEntry = { name: string; version?: string; path?: string; availability?: unknown }

@Injectable('BinaryManager')
export class BinaryManager extends BaseService {
  invalidateMiseInstallsCache(): void {}

  async getToolSnapshots(_requestedNames: string[]): Promise<Record<string, BinaryToolSnapshot>> {
    return {}
  }

  async tryClearDownloadCaches<T>(clear: () => Promise<T>): Promise<T | null> {
    return clear()
  }

  async getToolInstalledSizes(_names: string[]): Promise<BinaryToolInstalledSizes> {
    return {}
  }

  async getToolInventory(_signal?: AbortSignal): Promise<readonly ManagedCliInventoryEntry[]> {
    return []
  }

  async installByName(_request: BinaryInstallByNameRequest): Promise<void> {}

  async addCustomTool(_definition: CustomToolDefinition): Promise<void> {}

  async searchRegistry(_query: string): Promise<Array<{ name: string; tool: string }>> {
    return []
  }

  async getLatestVersions(_force?: boolean): Promise<Record<string, string>> {
    return {}
  }

  async removeTool(_request: BinaryRemoveRequest): Promise<BinaryRemoveResult> {
    return { status: 'cleanup_blocked', reason: 'backend_unavailable' }
  }
}
