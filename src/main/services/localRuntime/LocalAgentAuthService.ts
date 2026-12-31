// Lite edition stub: implementation removed; class kept for DI / type contracts only.
import { BaseService, Injectable } from '@main/core/lifecycle'
import type { LocalAgentAccount, LocalAgentConfiguration } from '@shared/ai/localAgent'
import type { RuntimeAccountResult, RuntimeLoginRequest, SubscriptionUsageResult } from '@cherrystudio/agent-runtime'
import type { WindowId } from '@shared/ipc/types'

type BrowserDecision = 'allow' | 'deny' | 'once' | string | boolean | Record<string, unknown>
@Injectable('LocalAgentAuthService')
export class LocalAgentAuthService extends BaseService {
  authenticate(requestId: string, draft: LocalAgentConfiguration, methodId: string, options?: Omit<RuntimeLoginRequest, 'methodId'>, senderId?: WindowId | null, agentId?: string): Promise<LocalAgentAccount> { return Promise.resolve(undefined as any) }
  logout(draft: LocalAgentConfiguration, agentId?: string): Promise<void> { return Promise.resolve(undefined as any) }
  getAccountGeneration(config: LocalAgentConfiguration): number { return (0) as any }
  recordAuthenticationFailure(config: LocalAgentConfiguration): void { return undefined }
  clearAuthenticationFailure(config: LocalAgentConfiguration): void { return undefined }
  isAuthenticationInvalidated(config: LocalAgentConfiguration): boolean { return (false) as any }
  readAccount(config: LocalAgentConfiguration): Promise<RuntimeAccountResult> { return Promise.resolve(undefined as any) }
  invalidateAgentSubscriptionUsage(agentId: string) { return undefined }
  prewarmSubscriptionUsage(agentId: string, sessionId?: string): void { return undefined }
  onLocalAgentEnabled(agentId: string): void { return undefined }
  onLocalAgentDisabled(agentId: string): void { return undefined }
  cancel(requestId: string, senderId?: WindowId | null): Promise<void> { return Promise.resolve(undefined as any) }
  respondToBrowserConsent(requestId: string, promptId: string, decision: BrowserDecision, senderId: WindowId | null) { return undefined }
  readSubscriptionUsage(agentId: string, sessionId?: string, options?: { force?: boolean }): Promise<SubscriptionUsageResult> { return Promise.resolve(undefined as any) }
}
