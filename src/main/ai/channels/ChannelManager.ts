// Lite edition stub: implementation removed; class kept for DI / type contracts only.
import { BaseService, Injectable } from '@main/core/lifecycle'
import type { ChannelAdapter } from './ChannelAdapter'
import type { ChannelLogEntry } from './types'
import type { WindowId } from '@shared/ipc/types'

@Injectable('ChannelManager')
export class ChannelManager extends BaseService {
  pause(reason?: string): Disposable { return undefined as any }
  drainInFlight(opts: { timeoutMs: number }): Promise<{ stragglerIds: string[] }> { return Promise.resolve({ stragglerIds: [] }) }
  listActiveWork(): Array<{ id: string; summary: string }> { return [] }
  start(): Promise<void> { return Promise.resolve(undefined) }
  stop(): Promise<void> { return Promise.resolve(undefined) }
  requestReconcile(channelId: string): void { return undefined }
  reconcileChannel(channelId: string): Promise<void> { return Promise.resolve(undefined) }
  waitForQrAndReconcile(agentId: string, channelId: string, timeoutMs?: any): Promise<string> { return Promise.resolve('') }
  beginQrLogin(owner: WindowId | null, channelId: string, requestId: string): boolean { return false }
  cancelQrLogin(owner: WindowId | null, channelId: string, requestId: string): void { return undefined }
  removeChannel(channelId: string): Promise<void> { return Promise.resolve(undefined) }
  getAdapterStatuses(agentId: string): Array<{ channelId: string; connected: boolean }> { return [] }
  getAgentAdapters(agentId: string): ChannelAdapter[] { return [] }
  getAdapter(channelId: string): ChannelAdapter | undefined { return undefined as any }
  getChannelLogs(channelId: string): ChannelLogEntry[] { return [] }
  reconcileAgent(agentId: string, clearSessionTracker?: any): void { return undefined }
}
