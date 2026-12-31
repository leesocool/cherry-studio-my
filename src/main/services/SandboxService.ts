// Lite edition stub: implementation removed; class kept for DI / type contracts only.
import { BaseService, Injectable } from '@main/core/lifecycle'
type SandboxSpec = Record<string, unknown>
type SandboxProbe = { supported: boolean }
type RawSandboxInstance = Record<string, unknown>
type SandboxInstance = Record<string, unknown>
type HostRpcBinding = Record<string, unknown>
type SandboxHostSupport = 'native' | 'unsupported' | string

export interface CreateNodeSandboxSpecOptions<C extends 'none' | 'stdio' = 'none'> {
  ownerId: string
  cwd: string
  args: readonly string[]
  channel?: C
  env?: Readonly<Record<string, string>>
  read?: readonly string[]
  write?: readonly string[]
  denyRead?: readonly string[]
  denyWrite?: readonly string[]
  network?: SandboxSpec['network']
  limits?: Partial<SandboxLimits>
}

@Injectable('SandboxService')
export class SandboxService extends BaseService {
  getHostSupport(): SandboxHostSupport { return undefined }
  getTempRoot(): string { return '' }
  probe(spec?: SandboxSpec): Promise<SandboxProbe> { return Promise.resolve(undefined as any) }
  createNodeSpec<C extends 'none' | 'stdio' = 'none'>(options: CreateNodeSandboxSpecOptions<C>): Promise<SandboxSpec & { channel: C }> { return Promise.resolve(undefined as any) }
}

type SandboxLimits = Record<string, unknown>

type CreateNodeSandboxSpecOptions<C = string> = { cwd?: string; channel?: C; [key: string]: unknown }
