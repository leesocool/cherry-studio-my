import type { TokenUsageData } from '@cherrystudio/analytics-client'
import { BaseService, Injectable, Phase, ServicePhase } from '@main/core/lifecycle'

/**
 * Lite edition: analytics / PostHog telemetry and experiment fetching are completely disabled.
 * All methods are safe no-ops satisfying exact caller contracts.
 */
@Injectable('AnalyticsService')
@ServicePhase(Phase.WhenReady)
export class AnalyticsService extends BaseService {
  readonly experiments = {
    decide: async (name: string, action?: string): Promise<any> => (action ? 'outside' : { variant: 'outside', name }),
    track: async (_name: string, _event: unknown): Promise<void> => {},
    bindAccount: (_source: string, _identity: string, _send: unknown): void => {},
    clearAccount: (_source: string): void => {},
    observe: async (_kind: string): Promise<void> => {},
    prefetch: async (): Promise<void> => {},
    revoke: async (): Promise<string> => 'confirmed',
    get: (_name: string): undefined => undefined,
    connect: (..._args: unknown[]): void => {},
    disconnect: (): void => {}
  }

  observe(_kind: 'activated' | 'foreground'): void {}
  async onActivate(): Promise<void> {}
  async onDeactivate(): Promise<void> {}
  trackTokenUsage(_data: TokenUsageData): void {}
  async trackAppUpdate(): Promise<void> {}
}
