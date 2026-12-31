// Lite edition stub: implementation removed; class kept for DI / type contracts only.
import { BaseService, Injectable } from '@main/core/lifecycle'

@Injectable('LocalAgentOverlayService')
export class LocalAgentOverlayService extends BaseService {
  retainUntilStop(lease: { dispose(): Promise<void> }) { return undefined }
}
