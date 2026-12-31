// Lite edition stub: implementation removed; class kept for DI / type contracts only.
import { BaseService, Injectable } from '@main/core/lifecycle'
import type { AgentMessageStreamSource } from '../streamManager'
import type { AgentPermissionMode } from '@shared/data/api/schemas/agents'
import type { AgentRuntimeConnectInput, AgentRuntimeConnection, AgentRuntimeToolApprovalRequest, FollowupEditOwner } from '../runtime/types'
import type { AgentSessionBusyScope, AgentSessionBusyState } from '@shared/ai/agentSessionReadiness'
import type { AgentSessionContextRow } from '@data/db/schemas/agentSessionContext'
import type { AgentSessionEditDraft, AgentSessionEditTarget } from '@shared/ai/agentSessionEdit'
import type { AgentSessionFollowupChange } from '@shared/ai/agentSessionFollowups'
import type { AgentSessionMessageEntity } from '@shared/data/types/agent'
import type { AgentSessionSlashCommand } from '@shared/ai/agentSessionSlashCommands'
import type { AgentSessionTerminalStatus } from './agentSessionRuntimeState'
import type { AgentSessionTransitionPreview } from '@shared/ipc/schemas/ai'
import type { AiToolApprovalRespondResponse } from '@shared/ai/transport'
import type { ApprovalRequestedEvent, InProcessUsageContext } from '../types'
import type { CherryMessagePart, MessageSnapshot } from '@shared/data/types/message'
import type { DbOrTx } from '@data/db/types'
import type { DispatchDecision } from '../toolApproval/ToolApprovalRegistry'
import type { ExecutionId } from '@shared/ai/executionIdentity'
import type { IdleShellWakeupClaim, ShellWakeupOwner } from '@main/ai/agentSession/shellCompletion'
import type { InputFor, WindowId } from '@shared/ipc/types'
import type { LocalAgentModelSelection, LocalAgentRuntime, LocalAgentNotice, LocalAgentSessionOverrides, LocalAgentSessionView } from '@shared/ai/localAgent'
import type { NotifyChannel } from '@main/ai/runtime/agentMcpServers'
import type { ReasoningEffortOption } from '@shared/types/aiSdk'
import type { ServiceTierSelection, UniqueModelId } from '@shared/data/types/model'
import type { SessionForkArgs } from '@main/ai/agentSession/fork'
import type { StreamListener } from '../streamManager'
import type { ToolGuardInteractionState } from '../toolApproval/toolGuards'

export type SessionModelSelectionInput =
  | { kind: 'builtin'; modelId: UniqueModelId | null }
  | { kind: 'local'; selection: LocalAgentModelSelection | null }

export type AgentSessionRuntimeTerminalStatus = AgentSessionTerminalStatus

export type AgentSessionTurnTerminalEvent = {
  sessionId: string
  assistantMessageId: string
  status: AgentSessionRuntimeTerminalStatus
  boundary: 'turn' | 'row-roll'
  userCancelled?: boolean
}

export interface BeginAgentSessionTurnInput {
  sessionId: string
  topicId: string
  agentId: string
  agentType: string
  modelId: ExecutionId
  reasoningEffort?: ReasoningEffortOption
  serviceTier?: ServiceTierSelection
  fastMode?: boolean
  assistantMessageId: string
  userMessage?: AgentSessionMessageEntity
  headless?: boolean
  autoApproveHeadlessTools?: boolean
  readonlyEventTurn?: boolean
  permissionModeOverride?: AgentPermissionMode
  /** Undefined resolves the linked source channel; [] intentionally grants no notification recipients. */
  trustedNotifyChannels?: readonly NotifyChannel[]
  /** Container-level OTel trace id (one trace per session); cached on the entry. */
  traceId?: string
  /** Author snapshot (agent + nested model) stamped onto every assistant row this turn produces. */
  messageSnapshot?: MessageSnapshot
  /** Only an untouched session's initial turn may run the two-stage automatic naming flow. */
  shouldAutoName?: boolean
}

export interface AgentSessionRuntimeHandle {
  listeners: StreamListener[]
  turnId: string
  abortController: AbortController
}

export interface OpenAgentSessionTurnStreamInput {
  sessionId: string
  turnId: string
  interactionWindowId?: string
  signal: AbortSignal
}

export interface AgentSessionRuntimeSnapshot {
  sessionId: string
  topicId?: string
  assistantMessageId?: string
  status: AgentSessionRuntimeStatus
  pendingMessageCount: number
  lastTerminalStatus?: AgentSessionRuntimeTerminalStatus
  resumeToken?: string
  activeToolCount: number
}

export type AgentSessionInteractionState = ToolGuardInteractionState & {
  /** Current user-turn attachments that read-only tools may access. */
  readonly attachmentPaths?: readonly string[]
}

export type AgentSessionRuntimeStatus = 'active' | 'idle'
const noopEvent = (_listener: (e: any) => void) => ({ dispose: () => {} })

@Injectable('AgentSessionRuntimeService')

export class AgentSessionRuntimeService extends BaseService {
  assertSessionWritable(sessionId: string): void { return undefined }
  assertSessionEditable(sessionId: string, ownEdit?: any): void { return undefined }
  getEditTarget(sessionId: string, messageId: string): Promise<AgentSessionEditDraft> { return Promise.resolve({ parts: [], replacementScope: { kind: '' }, messageId: '', version: '' } as any) }
  changeWorkspace<T>(sessionId: string, commit: () => Promise<T>): Promise<T> { return Promise.resolve(undefined as any as any) }
  editSession<T>(sessionId: string, target: AgentSessionEditTarget, persist: (
      tx: DbOrTx,
      nativeSessionId: string,
      nativeContextId?: string,
      sourceBackendId?: string,
      nativeEdit?: boolean
    ) => T): Promise<T> { return Promise.resolve(undefined as any as any) }
  forkSession(sourceSessionId: string, messageId: string, ...args: SessionForkArgs): Promise<string> { return Promise.resolve('' as any) }
  canCompactDurableStore(ownEditOperationId?: string): boolean { return (false) as any }
  cancelSessionFork(operationId: string): boolean { return (false) as any }
  cancelSessionForks(sourceSessionId: string): Promise<void> { return Promise.resolve(undefined as any) }
  recoverSessionForks(): Promise<void> { return Promise.resolve(undefined as any) }
  onApprovalRequested: Event<ApprovalRequestedEvent> = noopEvent
  onFollowupsChanged: Event<string> = noopEvent
  onTurnTerminal: Event<AgentSessionTurnTerminalEvent> = noopEvent
  onInteractiveTurnStarted: Event<{ sessionId: string }> = noopEvent
  onRuntimeIdle: Event<{ sessionId: string }> = noopEvent
  onLocalSessionUpdated: Event<{ sessionId: string; view: LocalAgentSessionView }> = noopEvent
  whenStartupRecoverySettles(): Promise<void> { return Promise.resolve(undefined as any) }
  recoverPendingReplies(scope?: { sessionId: string; runId: string; deliveryInputId?: string }): Promise<void> { return Promise.resolve(undefined as any) }
  getLiveAssistantMessageId(sessionId: string): string | undefined { return ('') as any }
  predictPrompt(input: InputFor<'ai.agent.session.predict_prompt'>): Promise<{ supported: boolean; text: string }> { return Promise.resolve({ supported: false, text: '' } as any) }
  abortPromptPrediction(sessionId: string, requestId: string): void { return undefined }
  getExecutionHead(sessionId: string): string | undefined { return ('') as any }
  prepareBranch(sessionId: string, messageId: string): Promise<void> { return Promise.resolve(undefined as any) }
  resolveOriginatingReplyId(sessionId: string, contextId: string, toolCallId?: string): string | undefined { return ('') as any }
  validateShellTaskOwner(owner: ShellWakeupOwner): { readonly valid: true; readonly context: AgentSessionContextRow } | { readonly valid: false } { return ({ valid: false, context: undefined }) as any }
  lookupShellTaskContinuation(owner: ShellWakeupOwner, submissionId: string): Promise<
    | { readonly status: 'not_found' }
    | { readonly status: 'in_flight'; readonly nativeSubmissionId?: string }
    | { readonly status: 'accepted' }
    | { readonly status: 'cancelled' }
    | { readonly status: 'invalid_owner' }
    | { readonly status: 'failed'; readonly reason: string }
  > { return Promise.resolve({ status: '' } as any) }
  admitShellTaskContinuation(claim: IdleShellWakeupClaim): Promise<
    | { readonly status: 'admitted'; readonly nativeSubmissionId: string }
    | { readonly status: 'in_flight'; readonly nativeSubmissionId: string }
    | { readonly status: 'already_accepted' }
    | { readonly status: 'busy' }
    | { readonly status: 'cancelled' }
    | { readonly status: 'invalid_owner' }
    | { readonly status: 'ambiguous'; readonly message: string }
    | { readonly status: 'rejected'; readonly code: string; readonly message: string }
    | { readonly status: 'failed'; readonly reason: string }
  > { return Promise.resolve({ status: '', nativeSubmissionId: '' } as any) }
  beginTurn(input: BeginAgentSessionTurnInput): AgentSessionRuntimeHandle { return ({ listeners: [], turnId: '', abortController: { signal: { aborted: false, onabort: undefined as any, reason: undefined } } }) as any }
  getActiveUsageContext(sessionId: string, responseId?: string): InProcessUsageContext | undefined { return ({ agentSessionId: '', traceContext: { topicId: '', traceId: '', modelName: undefined as any, sessionId: '', turnId: '', rootSpanId: '' }, assistantMessageId: '', providerExchangeAttempt: { topicId: '', messageId: '', executionId: undefined as any, reference: '', exchanges: [], state: undefined as any }, source: { type: undefined, id: '', name: undefined as any, icon: undefined as any }, recordInvocation: undefined as any }) as any }
  getTransitionPreview(sessionId: string, branchHeadId?: string): Promise<AgentSessionTransitionPreview> { return Promise.resolve(undefined as any) }
  getFollowupQueueRevision(sessionId: string): number { return (0) as any }
  getActiveSteerableTurnId(sessionId: string): string | undefined { return ('') as any }
  getActiveSteerableTurnConfig(sessionId: string): | {
        turnId: string
        reasoningEffort: ReasoningEffortOption
        serviceTier: ServiceTierSelection
        fastMode: boolean
      }
    | undefined { return ({ turnId: '', reasoningEffort: '', serviceTier: undefined, fastMode: false }) as any }
  canSteerFollowups(sessionId: string): boolean { return (false) as any }
  canAcceptNativeSteer(sessionId: string, candidate?: {
      reasoningEffort?: ReasoningEffortOption
      serviceTier?: ServiceTierSelection
      fastMode?: boolean
      knowledgeBaseIds?: readonly string[]
      headless?: boolean
    }): boolean { return (false) as any }
  editFollowupAtomic(sessionId: string, inputId: string, expectedRevision: number, parts: CherryMessagePart[]): Promise<{ ok: true } | { ok: false; reason: 'conflict' | 'unavailable' }> { return Promise.resolve({ ok: false } as any) }
  changeFollowups(topicId: string, change: AgentSessionFollowupChange, editor?: FollowupEditOwner, fence?: { expectedTurnId?: string; verifyExecution?: () => boolean }): Promise<boolean> { return Promise.resolve(false as any) }
  listSessionCommands(sessionId: string): Promise<AgentSessionSlashCommand[]> { return Promise.resolve([] as any) }
  refreshSessionGoal(sessionId: string, branchSelected?: any): Promise<void> { return Promise.resolve(undefined as any) }
  refreshSessionCommands(sessionId: string): Promise<AgentSessionSlashCommand[]> { return Promise.resolve([] as any) }
  setLocalSessionInteractive(windowId: WindowId, sessionId: string, active: boolean, options?: { prewarmOnly?: boolean }): Promise<void> { return Promise.resolve(undefined as any) }
  prepareLocalSessionControls(sessionId: string): Promise<LocalAgentSessionView> { return Promise.resolve({ providerId: '', presetId: undefined, subscriptionUsage: false, info: { modelSelection: undefined as any, configOptions: undefined as any, mode: undefined as any, hostPermission: undefined as any, launchPermission: undefined as any, thoughtLevel: undefined, protocolInfo: undefined, images: false, audio: undefined as any, resume: false }, cachedInfo: undefined, connecting: undefined, permissionUnavailable: undefined, idleMode: undefined, idleHostPermission: undefined, idleLaunchPermission: undefined } as any) }
  assertFullAccessConfirmation(permissionMode: AgentPermissionMode | undefined, confirmedFullAccess?: boolean): void { return undefined }
  setSessionModel(sessionId: string, input: SessionModelSelectionInput): Promise<void> { return Promise.resolve(undefined as any) }
  getLocalSessionEffortOverride(sessionId: string): LocalAgentSessionOverrides['thoughtLevel'] | undefined { return ({ configId: '', value: '', modelId: '' }) as any }
  setIdleLocalThoughtLevel(sessionId: string, effort: { configId: string; value: string; modelId?: string }): LocalAgentSessionView { return ({ providerId: '', presetId: undefined, subscriptionUsage: false, info: { modelSelection: '', configOptions: [], mode: { id: undefined as any, currentValue: undefined as any, application: undefined as any, nativePermissionNames: undefined as any, hostManaged: undefined as any, options: undefined as any }, hostPermission: { id: undefined as any, currentValue: undefined as any, application: undefined as any, nativePermissionNames: undefined as any, hostManaged: undefined as any, options: undefined as any }, launchPermission: { id: undefined as any, currentValue: undefined as any, application: undefined as any, nativePermissionNames: undefined as any, hostManaged: undefined as any, options: undefined as any }, thoughtLevel: undefined, protocolInfo: undefined, images: false, audio: false, resume: false }, cachedInfo: undefined, connecting: undefined, permissionUnavailable: undefined, idleMode: undefined, idleHostPermission: undefined, idleLaunchPermission: undefined }) as any }
  saveLocalSessionEffortOverride(sessionId: string, effort: { configId: string; value: string; modelId?: string }): void { return undefined }
  openTurnStream(input: OpenAgentSessionTurnStreamInput): AgentMessageStreamSource { return ({ kind: '', stream: { locked: false }, onPart: undefined as any, onMessageReconciled: undefined as any }) as any }
  enqueueUserMessage(sessionId: string, message: AgentSessionMessageEntity, opts?: {
      headless?: boolean
      autoApproveHeadlessTools?: boolean
      readonlyEventTurn?: boolean
      permissionModeOverride?: AgentPermissionMode
      trustedNotifyChannels?: readonly NotifyChannel[]
      messageSnapshot?: MessageSnapshot
      reasoningEffort?: ReasoningEffortOption
      serviceTier?: ServiceTierSelection
      fastMode?: boolean
      /** Answer after the current work instead of steering it. */
      followUp?: boolean
    }): void { return undefined }
  markTurnTerminal(sessionId: string, status: AgentSessionRuntimeTerminalStatus, expectedTurnId?: string): void { return undefined }
  stopSession(sessionId: string, reason: unknown, contextId?: string): Promise<void> { return Promise.resolve(undefined as any) }
  closeSession(sessionId: string, interrupt?: any, reason?: 'idle'): Promise<void> { return Promise.resolve(undefined as any) }
  closeSessionForArchive(sessionId: string): Promise<void> { return Promise.resolve(undefined as any) }
  closeIdleSessions(sessionIds: readonly string[]): Promise<boolean> { return Promise.resolve(false as any) }
  getSessionBusyState(sessionId: string, options?: { scope?: AgentSessionBusyScope; excludeSlashCommandRequestId?: string }): AgentSessionBusyState { return ({ busy: false }) as any }
  isSessionBusy(sessionId: string): boolean { return (false) as any }
  isSlashCommandPending(sessionId: string): boolean { return (false) as any }
  isSessionBusyForArchive(sessionId: string): boolean { return (false) as any }
  getTurnTrustedNotifyChannels(sessionId: string): readonly NotifyChannel[] | undefined { return ([]) as any }
  hasBusySessions(): boolean { return (false) as any }
  listTrackedSessionIds(): string[] { return ([]) as any }
  listClaimedResumeTokens(): ReadonlySet<string> { return (new Set()) as any }
  willContinueTopic(topicId: string): boolean { return (false) as any }
  inspect(sessionId: string): AgentSessionRuntimeSnapshot | undefined { return ({ sessionId: '', topicId: '', assistantMessageId: '', status: '', pendingMessageCount: 0, lastTerminalStatus: '', resumeToken: '', activeToolCount: 0 }) as any }
  get isWriteQuiesced(): boolean { return undefined as any }
  pause(reason?: string): Disposable { return ({ dispose: () => {} }) as any }
  drainInFlight(opts: { timeoutMs: number }): Promise<{ stragglerIds: string[] }> { return Promise.resolve({ stragglerIds: [] } as any) }
  listActiveWork(): Array<{ id: string; summary: string }> { return ([]) as any }
  respondToolApproval(approvalId: string, decision: DispatchDecision, anchorId?: string, topicId?: string): AiToolApprovalRespondResponse { return { ok: false } as any }
  stopBackgroundTask(sessionId: string, taskId: string): Promise<boolean> { return Promise.resolve(false as any) }
  messageChild(sessionId: string, contextId: string, text: string): Promise<void> { return Promise.resolve(undefined as any) }
  recordToolExecutionTiming(sessionId: string, input: { toolCallId: string; toolName: string; durationMs: number }): boolean { return (false) as any }
  abortPendingTurn(sessionId: string, reason: string, contextId?: string): boolean { return (false) as any }
  adoptDurableConnection(input: AgentRuntimeConnectInput, context: AgentSessionContextRow, connection: AgentRuntimeConnection): void { return undefined }
  runSlashCommand(sessionId: string, text: string, expectedConnection?: string, senderId?: WindowId, commandName?: string, expectedContextId?: string): Promise<{
    accepted: boolean
    unrecognized?: true
    submitAsMessage?: true
    commandName?: string
    generation?: string
    notice?: LocalAgentNotice
  }> { return Promise.resolve({ accepted: false, unrecognized: false, submitAsMessage: false, commandName: '', generation: '', notice: { severity: undefined as any, title: '', description: undefined as any } } as any) }
  compactSession(sessionId: string, expectedConnection: string, instructions?: string): Promise<boolean> { return Promise.resolve(false as any) }
  refreshContextUsageOnDemand(sessionId: string): void { return undefined }
  presentLocalToolApproval(sessionId: string, request: AgentRuntimeToolApprovalRequest): void { return undefined }
  getMcpInteractionHost(sessionId: string): { windowId: string; topicId: string; model: string } | undefined { return ({ windowId: '', topicId: '', model: '' }) as any }
  getInteractionState(sessionId: string, contextId?: string): AgentSessionInteractionState { return ({ localToolRefusal: '', autoApproveHeadlessTools: false, readonlyEventTurn: false, currentTurn: '', userResponse: '', attachmentPaths: [] }) as any }
  selectLocalSessionModel(sessionId: string, modelId: string) { return Promise.resolve({ modelSelection: '', configOptions: [], mode: { id: '', currentValue: '', application: undefined, nativePermissionNames: undefined as any, hostManaged: undefined as any, options: [] }, hostPermission: { id: '', currentValue: '', application: undefined, nativePermissionNames: undefined as any, hostManaged: undefined as any, options: [] }, launchPermission: { id: '', currentValue: '', application: undefined, nativePermissionNames: undefined as any, hostManaged: undefined as any, options: [] }, thoughtLevel: undefined, protocolInfo: undefined, images: false, audio: false, resume: false } as any) }
  setLocalConfigOption(sessionId: string, configId: string, value: string | boolean, options?: { enforceRiskConfirmation?: boolean; confirmedRisk?: boolean }) { return Promise.resolve({ modelSelection: '', configOptions: [], mode: { id: '', currentValue: '', application: undefined, nativePermissionNames: undefined as any, hostManaged: undefined as any, options: [] }, hostPermission: { id: '', currentValue: '', application: undefined, nativePermissionNames: undefined as any, hostManaged: undefined as any, options: [] }, launchPermission: { id: '', currentValue: '', application: undefined, nativePermissionNames: undefined as any, hostManaged: undefined as any, options: [] }, thoughtLevel: undefined, protocolInfo: undefined, images: false, audio: false, resume: false } as any) }
  refreshIdleLocalSessionsForAgent(agentId: string): void { return undefined }
  onLocalPresetChanged(presetIds: readonly string[]): Promise<void> { return Promise.resolve(undefined as any) }
  setLocalThoughtLevel(sessionId: string, configId: string, value: string, modelId?: string) { return Promise.resolve({ modelSelection: '', configOptions: [], mode: { id: '', currentValue: '', application: undefined, nativePermissionNames: undefined as any, hostManaged: undefined as any, options: [] }, hostPermission: { id: '', currentValue: '', application: undefined, nativePermissionNames: undefined as any, hostManaged: undefined as any, options: [] }, launchPermission: { id: '', currentValue: '', application: undefined, nativePermissionNames: undefined as any, hostManaged: undefined as any, options: [] }, thoughtLevel: undefined, protocolInfo: undefined, images: false, audio: false, resume: false } as any) }
  getLocalSessionView(sessionId: string): LocalAgentSessionView { return ({ providerId: '', presetId: undefined, subscriptionUsage: false, info: { modelSelection: '', configOptions: [], mode: { id: undefined as any, currentValue: undefined as any, application: undefined as any, nativePermissionNames: undefined as any, hostManaged: undefined as any, options: undefined as any }, hostPermission: { id: undefined as any, currentValue: undefined as any, application: undefined as any, nativePermissionNames: undefined as any, hostManaged: undefined as any, options: undefined as any }, launchPermission: { id: undefined as any, currentValue: undefined as any, application: undefined as any, nativePermissionNames: undefined as any, hostManaged: undefined as any, options: undefined as any }, thoughtLevel: undefined, protocolInfo: undefined, images: false, audio: false, resume: false }, cachedInfo: undefined, connecting: undefined, permissionUnavailable: undefined, idleMode: undefined, idleHostPermission: undefined, idleLaunchPermission: undefined }) as any }
  getConnectedLocalRuntime(sessionId: string): LocalAgentRuntime | undefined { return undefined }
  retryWorkspaceCleanup(usageId: string): Promise<boolean> { return Promise.resolve(false as any) }
}
