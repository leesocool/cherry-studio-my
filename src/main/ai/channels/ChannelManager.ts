// Lite edition stub: implementation removed; class kept for DI / type contracts only.
import { BaseService, Injectable } from '@main/core/lifecycle'
import type { ChannelAdapter } from './ChannelAdapter'
import type { ChannelLogEntry } from './types'
import type { WindowId } from '@shared/ipc/types'

@Injectable('ChannelManager')
export class ChannelManager extends BaseService {
  pause(reason?: string): Disposable { return ({ dispose: () => {} }) as any }
  drainInFlight(opts: { timeoutMs: number }): Promise<{ stragglerIds: string[] }> { return Promise.resolve({ stragglerIds: [] } as any) }
  listActiveWork(): Array<{ id: string; summary: string }> { return ([]) as any }
  start(): Promise<void> { return Promise.resolve(undefined as any) }
  stop(): Promise<void> { return Promise.resolve(undefined as any) }
  requestReconcile(channelId: string): void { return undefined }
  reconcileChannel(channelId: string): Promise<void> { return Promise.resolve(undefined as any) }
  waitForQrAndReconcile(agentId: string, channelId: string, timeoutMs?: any): Promise<string> { return Promise.resolve('' as any) }
  beginQrLogin(owner: WindowId | null, channelId: string, requestId: string): boolean { return (false) as any }
  cancelQrLogin(owner: WindowId | null, channelId: string, requestId: string): void { return undefined }
  removeChannel(channelId: string): Promise<void> { return Promise.resolve(undefined as any) }
  getAdapterStatuses(agentId: string): Array<{ channelId: string; connected: boolean }> { return ([]) as any }
  getAgentAdapters(agentId: string): ChannelAdapter[] { return ([]) as any }
  getAdapter(channelId: string): ChannelAdapter | undefined { return undefined as any }
  getChannelLogs(channelId: string): ChannelLogEntry[] { return ([]) as any }
  reconcileAgent(agentId: string, clearSessionTracker?: any): void { return undefined }
}
