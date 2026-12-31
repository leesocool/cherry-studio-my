// Lite edition stub: implementation removed; class kept for DI / type contracts only.
import { BaseService, Injectable } from '@main/core/lifecycle'
import type { AgentSessionEntity, ReuseOrCreateAgentSessionDto } from '@shared/data/api/schemas/agentSessions'
import type { AgentSessionWorkspaceSource } from '@shared/data/api/schemas/agentWorkspaces'
import type { LocalAgentLaunchSettings } from '@shared/ai/localAgent'

export class AgentSessionArchiveBusyError extends Error {}
@Injectable('AgentLifecycleService')
export class AgentLifecycleService extends BaseService {
  reassignSession(sessionId: string, arg1: { agentId: string }): Promise<AgentSessionEntity> { return Promise.resolve(undefined as any) }
  archiveAgent(agentId: string, options: { archiveSessions: boolean }) { return Promise.resolve({ deleted: false, deletedSessionIds: [] } as any) }
  purgeAgent(agentId: string) { return Promise.resolve({ deleted: false, deletedSessionIds: [] } as any) }
  deleteActiveAgentPermanently(agentId: string, deleteSessions: boolean) { return Promise.resolve({ deleted: false, deletedSessionIds: [] } as any) }
  restoreAgent(agentId: string, launchSettings?: LocalAgentLaunchSettings) { return Promise.resolve(undefined as any) }
  deleteTaskWithSessions(taskId: string, options?: { deleteConversations?: boolean; onAdmitted?: () => Promise<void> }) { return Promise.resolve(false as any) }
  archiveSessions(ids: string[]): Promise<{ deletedIds: string[] }> { return Promise.resolve({ deletedIds: [] } as any) }
  archiveConversation(sessionId: string): Promise<{ deletedIds: string[]; deletedAt: string }> { return Promise.resolve({ deletedIds: [], deletedAt: '' } as any) }
  purgeSessions(ids: string[]): Promise<{ deletedIds: string[] }> { return Promise.resolve({ deletedIds: [] } as any) }
  deleteActiveSessionsPermanently(ids: string[]): Promise<{ deletedIds: string[] }> { return Promise.resolve({ deletedIds: [] } as any) }
  retryWorkspaceCleanup(id: string): Promise<{ status: 'confirmed' | 'unconfirmed' | 'unavailable' }> { return Promise.resolve({ status: '' } as any) }
  createUserTerminal(input: {
    sessionId: string
    shell: 'default' | 'posix' | 'bash' | 'powershell'
    operationId: string
  }) { return Promise.resolve({ kind: '', resource: { id: [], host: { conversationId: undefined as any, generation: undefined as any }, kind: undefined as any, shell: undefined as any, context: { contextId: undefined as any, bindingId: undefined as any, revision: undefined as any }, claimedContext: undefined as any, process: undefined as any, cleanup: undefined as any, retention: undefined as any, cancelRevision: 0, control: undefined as any, controlRevision: 0, revision: 0, outputCursor: 0, screenAvailable: undefined as any, geometryEpoch: undefined as any, editor: undefined as any, shellFacts: undefined as any, command: undefined as any, stopReason: undefined as any }, inputHandled: false } as any) }
  setSessionWorkspace(id: string, source: AgentSessionWorkspaceSource) { return Promise.resolve(undefined as any) }
  deleteRunSessionsPermanently(ids: string[]) { return Promise.resolve({ deletedIds: [], deletedAt: 0 } as any) }
  restoreSession(id: string) { return Promise.resolve(undefined as any) }
  restoreConversation(sessionId: string) { return Promise.resolve(undefined as any) }
  archiveAgentSessions(agentId: string) { return Promise.resolve({ deletedIds: [] } as any) }
  deleteWorkspace(workspaceId: string) { return Promise.resolve({ deletedIds: [] } as any) }
  reuseOrCreateSession(input: ReuseOrCreateAgentSessionDto) { return Promise.resolve({ session: undefined, created: false, deletedDuplicateSessionIds: [] } as any) }
  purgeExpiredSessions(cutoffMs: number, limit: number) { return Promise.resolve({ purgedIds: [], hasMore: false, deferredWorkspacePaths: [] } as any) }
  purgeExpiredAgents(cutoffMs: number, limit: number) { return Promise.resolve({ purgedIds: [], hasMore: false } as any) }
  reconcile() { return Promise.resolve(0 as any) }
  sweepOrphans(signal?: AbortSignal) { return Promise.resolve({ removed: [], failedDrivers: [] } as any) }
  pauseIngress(reason?: string): Disposable { return ({ dispose: () => {} }) as any }
  pauseExecution(reason?: string): Disposable { return ({ dispose: () => {} }) as any }
  drainIngress(options: { timeoutMs: number }): Promise<{ stragglerIds: string[] }> { return Promise.resolve({ stragglerIds: [] } as any) }
  drainInFlight(options: { timeoutMs: number }): Promise<{ stragglerIds: string[] }> { return Promise.resolve({ stragglerIds: [] } as any) }
  listActiveWork(): Array<{ id: string; summary: string }> { return ([]) as any }
}
