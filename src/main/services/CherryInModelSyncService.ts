import { BaseService, Injectable, Phase, ServicePhase } from '@main/core/lifecycle'

/**
 * Lite edition disables background CherryIN model endpoint syncing.
 */
@Injectable('CherryInModelSyncService')
@ServicePhase(Phase.WhenReady)
export class CherryInModelSyncService extends BaseService {
  protected onReady(): void {}

  public async check(): Promise<void> {}
}
