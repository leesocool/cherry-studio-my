// Lite edition stub: implementation removed; class kept for DI / type contracts only.
import { BaseService, Injectable } from '@main/core/lifecycle'
import type * as z from 'zod'
import type { TerminalCommand, TerminalContext, TerminalConversationId, TerminalHostContract, TerminalHostIdentity, TerminalReceipt, TerminalResourceId, TerminalResourceState } from './contracts'
import type { TerminalViewFrame, GhosttyTheme, TerminalViewLayout } from '@shared/types/terminal'
import type { WindowId } from '@shared/ipc/types'
import type { terminalViewAction } from '@shared/ipc/schemas/terminal'

export interface TerminalLease {
  conversationId: TerminalConversationId
  context: TerminalContext
  workspaceRevision: number
}

export interface TerminalResourceRef {
  host: TerminalHostIdentity
  id: TerminalResourceId
}

@Injectable('TerminalService')
export class TerminalService extends BaseService {
  flushTerminalOutputMatchers(resourceId: string, conversationId: string): void { return undefined }
  createUserTerminal(conversationId: string, cwd: string, shell: 'default' | 'posix' | 'bash' | 'powershell', replayKey: string, workspaceRevision: number, prepare: () => Promise<void>): Promise<TerminalReceipt> { return Promise.resolve({ kind: '', resource: { id: [], host: { conversationId: undefined as any, generation: undefined as any }, kind: undefined as any, shell: undefined as any, context: { contextId: undefined as any, bindingId: undefined as any, revision: undefined as any }, claimedContext: undefined as any, process: undefined as any, cleanup: undefined as any, retention: undefined as any, cancelRevision: 0, control: undefined as any, controlRevision: 0, revision: 0, outputCursor: 0, screenAvailable: undefined as any, geometryEpoch: undefined as any, editor: undefined as any, shellFacts: undefined as any, command: undefined as any, stopReason: undefined as any }, inputHandled: false } as any) }
  attachRuntime(input: { conversationId: string; contextId: string; bindingId: string }): Promise<TerminalLease> { return Promise.resolve({ conversationId: [], context: { contextId: '', bindingId: '', revision: 0 }, workspaceRevision: 0 } as any) }
  workspaceRevision(conversationId: string): number { return (0) as any }
  changeWorkspace<T>(conversationId: string, commit: () => T): Promise<T> { return Promise.resolve(undefined as any as any) }
  releaseRuntime(lease: TerminalLease): Promise<void> { return Promise.resolve(undefined as any) }
  mutate(ref: TerminalResourceRef, command: Exclude<TerminalCommand, { kind: 'bind' | 'release-context' | 'start' }>, replayKey?: string): Promise<TerminalReceipt> { return Promise.resolve({ kind: '', resource: { id: [], host: { conversationId: undefined as any, generation: undefined as any }, kind: undefined as any, shell: undefined as any, context: { contextId: undefined as any, bindingId: undefined as any, revision: undefined as any }, claimedContext: undefined as any, process: undefined as any, cleanup: undefined as any, retention: undefined as any, cancelRevision: 0, control: undefined as any, controlRevision: 0, revision: 0, outputCursor: 0, screenAvailable: undefined as any, geometryEpoch: undefined as any, editor: undefined as any, shellFacts: undefined as any, command: undefined as any, stopReason: undefined as any }, inputHandled: false } as any) }
  stopTurn(lease: TerminalLease, turnId: string): Promise<void> { return Promise.resolve(undefined as any) }
  listForLease(lease: TerminalLease) { return ([]) as any }
  list(conversationId: TerminalConversationId): TerminalResourceState[] { return ([]) as any }
  hasActiveResources(conversationId: string): boolean { return (false) as any }
  listForView(conversationId: TerminalConversationId, selectedId?: string, call?: { toolCallId: string; toolTaskId: string }) { return ({ resources: [], truncated: false }) as any }
  read(ref: TerminalResourceRef, cursor?: any, limit?: any, commandEnd?: number) { return undefined }
  readText(ref: TerminalResourceRef, cursor?: any, limit?: any, commandEnd?: number) { return ({ start: undefined, next: undefined, end: undefined, truncated: undefined, output: undefined }) as any }
  detachOutput(ref: TerminalResourceRef): void { return undefined }
  wait(ref: TerminalResourceRef, options: {
      signal?: AbortSignal
      budgetMs?: number
      commandId?: string
      foreground?: boolean
      promoteAt?: number
      deadlineAt?: number
      prompt?: boolean
    }, output?: (data: Uint8Array, truncated: boolean) => void) { return Promise.resolve({ status: '', resource: { id: [], host: { conversationId: undefined as any, generation: undefined as any }, kind: undefined as any, shell: undefined as any, context: { contextId: undefined as any, bindingId: undefined as any, revision: undefined as any }, claimedContext: undefined as any, process: undefined as any, cleanup: undefined as any, retention: undefined as any, cancelRevision: 0, control: undefined as any, controlRevision: 0, revision: 0, outputCursor: 0, screenAvailable: undefined as any, geometryEpoch: undefined as any, editor: undefined as any, shellFacts: undefined as any, command: undefined as any, stopReason: undefined as any }, cursor: undefined, promoted: undefined } as any) }
  openView(ref: TerminalResourceRef, owner: WindowId): string { return ('') as any }
  viewFrame(viewId: string, owner: WindowId, rowStart: number, offset: number, revision: number | null, theme?: GhosttyTheme, layout?: TerminalViewLayout): Promise<TerminalViewFrame> { return Promise.resolve({ sourceOrigin: 0, sourceTotal: 0, sourceContentEnd: 0, alternate: false, blockIndexRevision: 0, blocks: [], search: { queryRevision: 0, resultRevision: 0, status: undefined as any, count: 0, selected: undefined as any, matches: [], highlightsLimited: false, partial: false }, layoutRevision: 0, controlling: false, agentConnected: false, scrollOffset: 0, viewId: '', resource: { id: [], host: { conversationId: [], generation: [] }, kind: '', shell: '', context: { contextId: '', bindingId: '', revision: 0 }, claimedContext: { contextId: undefined as any, bindingId: undefined as any, revision: undefined as any }, process: { kind: undefined as any }, cleanup: '', retention: { kind: undefined as any, turnId: undefined as any }, cancelRevision: 0, control: { kind: undefined as any }, controlRevision: 0, revision: 0, outputCursor: 0, screenAvailable: false, geometryEpoch: 0, editor: { kind: undefined as any, revision: undefined as any }, shellFacts: { kind: undefined as any }, command: { id: undefined as any, start: undefined as any, status: undefined as any }, stopReason: '' }, geometryEpoch: 0, revision: 0, baseRevision: 0, rowStart: 0, rowIndices: [], complete: false, styles: [], snapshot: { cursor: { r: 0, g: 0, b: 0 }, background: { r: 0, g: 0, b: 0 }, cols: 0, rows: 0, foreground: { r: 0, g: 0, b: 0 }, cursorX: 0, cursorY: 0, cursorVisible: false, focusReporting: false, cursorBlinking: false, cursorStyle: 0, dirtyRows: [], rowData: [] } } as any) }
  userAction(viewId: string, owner: WindowId, operationId: number, controlRevision: number, action: z.infer<typeof terminalViewAction>): Promise<TerminalReceipt> { return Promise.resolve({ kind: '', resource: { id: [], host: { conversationId: undefined as any, generation: undefined as any }, kind: undefined as any, shell: undefined as any, context: { contextId: undefined as any, bindingId: undefined as any, revision: undefined as any }, claimedContext: undefined as any, process: undefined as any, cleanup: undefined as any, retention: undefined as any, cancelRevision: 0, control: undefined as any, controlRevision: 0, revision: 0, outputCursor: 0, screenAvailable: undefined as any, geometryEpoch: undefined as any, editor: undefined as any, shellFacts: undefined as any, command: undefined as any, stopReason: undefined as any }, inputHandled: false } as any) }
  runUserCommand(ref: TerminalResourceRef, owner: WindowId, input: { command: string; operationId: string; waitForPromptMs?: number }): Promise<TerminalReceipt> { return Promise.resolve({ kind: '', resource: { id: [], host: { conversationId: undefined as any, generation: undefined as any }, kind: undefined as any, shell: undefined as any, context: { contextId: undefined as any, bindingId: undefined as any, revision: undefined as any }, claimedContext: undefined as any, process: undefined as any, cleanup: undefined as any, retention: undefined as any, cancelRevision: 0, control: undefined as any, controlRevision: 0, revision: 0, outputCursor: 0, screenAvailable: undefined as any, geometryEpoch: undefined as any, editor: undefined as any, shellFacts: undefined as any, command: undefined as any, stopReason: undefined as any }, inputHandled: false } as any) }
  listBlocks(viewId: string, owner: WindowId, input: Omit<TerminalHostContract['methods']['listBlocks']['input'], 'host' | 'id' | 'viewId'>): Promise<TerminalHostContract['methods']['listBlocks']['output']> { return Promise.resolve({ kind: '' } as any) }
  readBlock(viewId: string, owner: WindowId, input: Omit<TerminalHostContract['methods']['readBlock']['input'], 'host' | 'id' | 'viewId'>): Promise<TerminalHostContract['methods']['readBlock']['output']> { return Promise.resolve({ kind: '' } as any) }
  setSearch(viewId: string, owner: WindowId, input: Omit<TerminalHostContract['methods']['setSearch']['input'], 'host' | 'id' | 'viewId'>): Promise<TerminalHostContract['methods']['setSearch']['output']> { return Promise.resolve({ queryRevision: 0, resultRevision: 0, status: '', count: 0, selected: { index: 0, range: undefined as any }, matches: [], highlightsLimited: false, partial: false } as any) }
  navigateSearch(viewId: string, owner: WindowId, input: Omit<TerminalHostContract['methods']['navigateSearch']['input'], 'host' | 'id' | 'viewId'>) { return Promise.resolve({ queryRevision: 0, resultRevision: 0, status: '', count: 0, selected: { index: undefined as any, range: undefined as any }, matches: [], highlightsLimited: false, partial: false } as any) }
  closeSearch(viewId: string, owner: WindowId, queryRevision: number) { return Promise.resolve(undefined as any as any) }
  closeView(viewId: string, owner: WindowId): Promise<void> { return Promise.resolve(undefined as any) }
  viewLink(viewId: string, owner: WindowId, input: { revision: number; geometryEpoch: number; x: number; y: number }): Promise<string | null> { return Promise.resolve('' as any) }
  prepareReopenConversation(conversationId: TerminalConversationId): Promise<void> { return Promise.resolve(undefined as any) }
  reopenConversation(conversationId: TerminalConversationId): Promise<void> { return Promise.resolve(undefined as any) }
  closeConversation(conversationId: TerminalConversationId): Promise<TerminalResourceState[]> { return Promise.resolve([] as any) }
  onResourceState(...args: any[]): any { return ({ dispose: () => {} }) as any }
  onConversationClosed(...args: any[]): any { return ({ dispose: () => {} }) as any }
}
