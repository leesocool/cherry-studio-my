import { BaseService, Injectable, Phase, ServicePhase } from '@main/core/lifecycle'

/**
 * Lite edition: Cherry Cloud notification polling / SSE stream is disabled.
 */
@Injectable('CherryCloudNotificationService')
@ServicePhase(Phase.WhenReady)
export class CherryCloudNotificationService extends BaseService {
  public isActive(): boolean {
    return false
  }
}
