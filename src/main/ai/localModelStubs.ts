/**
 * Lite edition stubs for local-model services. Kept registered in the DI container only so legacy
 * callers and @DependsOn references never throw "service not found"; they never download models,
 * never spawn inference utility processes, and always report models as unavailable.
 */
import { BaseService, Injectable, Phase, ServicePhase } from '@main/core/lifecycle'

@Injectable('LocalModelService')
@ServicePhase(Phase.Background)
export class LocalModelService extends BaseService {
  isDefaultModelReady(_capability: string): boolean {
    return false
  }
  listModels(): unknown[] {
    return []
  }
  async refreshStatus(): Promise<unknown[]> {
    return []
  }
  getStorageInfo() {
    return { installedBytes: 0, models: [] }
  }
}

@Injectable('OcrInferenceService')
@ServicePhase(Phase.WhenReady)
export class OcrInferenceService extends BaseService {
  async recognize(_source: unknown, _signal?: AbortSignal): Promise<{ text: string; lines: unknown[] }> {
    return { text: '', lines: [] }
  }
  isModelReady(): boolean {
    return false
  }
}
