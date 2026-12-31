// Lite edition stub: implementation removed; class kept for DI / type contracts only.
import { BaseService, Injectable } from '@main/core/lifecycle'
import type { AgentSessionEntity, ReuseOrCreateAgentSessionDto } from '@shared/data/api/schemas/agentSessions'
import type { AgentSessionWorkspaceSource } from '@shared/data/api/schemas/agentWorkspaces'
import type { LocalAgentLaunchSettings } from '@shared/ai/localAgent'

export class AgentSessionArchiveBusyError extends Error {}
@Injectable('AgentLifecycleService')
export class AgentLifecycleService extends BaseService {
  reassignSession(sessionId: string, arg1: { agentId: string }): Promise<AgentSessionEntity> { return Promise.resolve(undefined) }
  archiveAgent(agentId: string, options: { archiveSessions: boolean }) { return Promise.resolve({ deleted: false, deletedSessionIds: [] }) }
  purgeAgent(agentId: string) { return Promise.resolve({ deleted: false, deletedSessionIds: [] }) }
  deleteActiveAgentPermanently(agentId: string, deleteSessions: boolean) { return Promise.resolve({ deleted: false, deletedSessionIds: [] }) }
  restoreAgent(agentId: string, launchSettings?: LocalAgentLaunchSettings) { return Promise.resolve(undefined) }
  deleteTaskWithSessions(taskId: string, options?: { deleteConversations?: boolean; onAdmitted?: () => Promise<void> }) { return Promise.resolve(false) }
  archiveSessions(ids: string[]): Promise<{ deletedIds: string[] }> { return Promise.resolve({ deletedIds: [] }) }
  archiveConversation(sessionId: string): Promise<{ deletedIds: string[]; deletedAt: string }> { return Promise.resolve({ deletedIds: [], deletedAt: '' }) }
  purgeSessions(ids: string[]): Promise<{ deletedIds: string[] }> { return Promise.resolve({ deletedIds: [] }) }
  deleteActiveSessionsPermanently(ids: string[]): Promise<{ deletedIds: string[] }> { return Promise.resolve({ deletedIds: [] }) }
  retryWorkspaceCleanup(id: string): Promise<{ status: 'confirmed' | 'unconfirmed' | 'unavailable' }> { return Promise.resolve({ status: '' }) }
  createUserTerminal(input: {
    sessionId: string
    shell: 'default' | 'posix' | 'bash' | 'powershell'
    operationId: string
  }) { return Promise.resolve({ kind: '', resource: { id: [], host: { conversationId: undefined as any, generation: undefined as any }, kind: undefined as any, shell: undefined as any, context: { contextId: undefined as any, bindingId: undefined as any, revision: undefined as any }, claimedContext: undefined as any, process: undefined as any, cleanup: undefined as any, retention: undefined as any, cancelRevision: 0, control: undefined as any, controlRevision: 0, revision: 0, outputCursor: 0, screenAvailable: undefined as any, geometryEpoch: undefined as any, editor: undefined as any, shellFacts: undefined as any, command: undefined as any, stopReason: undefined as any }, inputHandled: false }) }
  setSessionWorkspace(id: string, source: AgentSessionWorkspaceSource) { return Promise.resolve(undefined) }
  deleteRunSessionsPermanently(ids: string[]) { return Promise.resolve({ deletedIds: [], deletedAt: 0 }) }
  restoreSession(id: string) { return Promise.resolve(undefined) }
  restoreConversation(sessionId: string) { return Promise.resolve(undefined) }
  archiveAgentSessions(agentId: string) { return Promise.resolve({ deletedIds: [] }) }
  deleteWorkspace(workspaceId: string) { return Promise.resolve({ deletedIds: [] }) }
  reuseOrCreateSession(input: ReuseOrCreateAgentSessionDto) { return Promise.resolve({ session: undefined, created: false, deletedDuplicateSessionIds: [] }) }
  purgeExpiredSessions(cutoffMs: number, limit: number) { return Promise.resolve({ purgedIds: [], hasMore: false, deferredWorkspacePaths: [] }) }
  purgeExpiredAgents(cutoffMs: number, limit: number) { return Promise.resolve({ purgedIds: [], hasMore: false }) }
  reconcile() { return Promise.resolve(0) }
  sweepOrphans(signal?: AbortSignal) { return Promise.resolve({ removed: [], failedDrivers: [] }) }
  pauseIngress(reason?: string): Disposable { return undefined as any }
  pauseExecution(reason?: string): Disposable { return undefined as any }
  drainIngress(options: { timeoutMs: number }): Promise<{ stragglerIds: string[] }> { return Promise.resolve({ stragglerIds: [] }) }
  drainInFlight(options: { timeoutMs: number }): Promise<{ stragglerIds: string[] }> { return Promise.resolve({ stragglerIds: [] }) }
  listActiveWork(): Array<{ id: string; summary: string }> { return [] }
}
