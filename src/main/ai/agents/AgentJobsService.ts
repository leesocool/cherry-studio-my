// Lite edition stub: implementation removed; class kept for DI / type contracts only.
import { BaseService, Injectable } from '@main/core/lifecycle'
import type { AgentSessionWorkspaceSource } from '@shared/data/api/schemas/agentWorkspaces'
import type { AgentTaskForm, AgentTaskPatch } from '@shared/ipc/schemas/ai'
import type { DbOrTx } from '@data/db/types'
import type { JobCancelResult } from '@main/core/job/types'
import type { ScheduledTaskEntity } from '@shared/data/api/schemas/agents'

export class AgentTaskDomainError extends Error {}
@Injectable('AgentJobsService')
export class AgentJobsService extends BaseService {
  drainInFlight(options: { timeoutMs: number }): Promise<{ settled: boolean }> { return Promise.resolve({ settled: true } as any) }
  releaseRunSession(runId: string): void { return undefined }
  discardRunSession(sessionId: string): void { return undefined }
  createTaskTx(tx: DbOrTx, agentId: string, form: AgentTaskForm): { taskId: string; sessionLinksChanged: boolean; boundSessionId?: string } { return ({ taskId: '', sessionLinksChanged: false, boundSessionId: '' }) as any }
  afterTaskCreated(agentId: string, taskId: string, options?: { sessionLinksChanged?: boolean; boundSessionId?: string }): void { return undefined }
  createTask(agentId: string, form: AgentTaskForm): ScheduledTaskEntity { return undefined }
  withTaskLock<T>(taskId: string, fn: () => Promise<T> | T): Promise<T> { return Promise.resolve(fn() as any) }
  updateTaskTx(tx: DbOrTx, agentId: string, taskId: string, patch: AgentTaskPatch, options?: { expectedUpdatedAt?: string }): { taskId: string; triggerChanged: boolean; sessionLinksChanged: boolean; affectedSessionIds: string[] } | null { return ({ taskId: '', triggerChanged: false, sessionLinksChanged: false, affectedSessionIds: [] }) as any }
  afterTaskUpdated(agentId: string, result: {
      taskId: string
      triggerChanged: boolean
      sessionLinksChanged: boolean
      affectedSessionIds?: readonly string[]
    }): void { return undefined }
  updateTask(agentId: string, taskId: string, patch: AgentTaskPatch, options?: { expectedUpdatedAt?: string }): ScheduledTaskEntity | null { return undefined }
  pauseTask(agentId: string, taskId: string, options?: { strictState?: boolean; beforeExecute?: () => void }): Promise<ScheduledTaskEntity | null> { return Promise.resolve(undefined as any) }
  resumeTask(agentId: string, taskId: string, options?: { strictState?: boolean }): ScheduledTaskEntity | null { return undefined }
  deleteTask(agentId: string, taskId: string, options?: { deleteConversations?: boolean; beforeExecute?: () => void }): Promise<boolean> { return Promise.resolve(false as any) }
  runTaskNow<R = { runId: string; taskId: string }>(taskId: string, options?: {
      agentId?: string
      idempotencyKey?: string
      runInTx?: (enqueueTx: (tx: DbOrTx) => { runId: string; taskId: string }) => Promise<R> | R
    }): Promise<R> { return Promise.resolve(undefined as any as any) }
  runTask(agentId: string, taskId: string): Promise<boolean> { return Promise.resolve(false as any) }
  cancelTaskRun(agentId: string, taskId: string, runId: string, reason?: string, options?: { beforeExecute?: () => void }): Promise<JobCancelResult> { return Promise.resolve({ outcome: '' } as any) }
  bindTaskSessionReuse(params: {
    scheduleId: string
    sessionId: string
    agentId: string
    workspace: AgentSessionWorkspaceSource
    reuseRevision: number
  }): boolean { return (false) as any }
}
